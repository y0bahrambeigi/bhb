package ir.saban.shm;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
public class Engine {
    static final int N = 4096;
    static final double FS = 100.0, FMIN = 0.5, FMAX = 5.0;
    static final String VERSION = "2.0.0-android-research";
    static final String DISCLAIMER = "Research indicator only; not a structural safety clearance or damage diagnosis.";
    enum Level { NORMAL, ATTENTION, WARNING, CRITICAL, NO_DATA }
    record Window(double temperature, double[] acceleration) {}
    record Peak(double hz, double rms, double quality) {}
    record Baseline(double intercept, double slope, double residualHz, double minT, double maxT, int count) {
        double expected(double t) { return intercept + slope*t; }
    }
    record Result(int index, double t, double measured, double expected, double drop, double rms,
                  double quality, Level candidate, Level confirmed, String note) {}
    record Run(Baseline baseline, String source, List<Result> rows) {}
    static class Detector {
        final Deque<Level> queue = new ArrayDeque<>();
        Level update(Level level) {
            if (level == Level.NO_DATA) { queue.clear(); return level; }
            queue.addLast(level); if (queue.size()>3) queue.removeFirst();
            // No confirmed alarm until all three consecutive usable windows qualify.
            return queue.size()<3 ? Level.NORMAL : Collections.min(queue);
        }
    }
    static Level classify(double absolutePct) {
        if (!Double.isFinite(absolutePct)) return Level.NO_DATA;
        return absolutePct >= 5 ? Level.CRITICAL : absolutePct >= 2.5 ? Level.WARNING : absolutePct >= 1 ? Level.ATTENTION : Level.NORMAL;
    }
    static Window simulate(Random r, double t, double stiffness) {
        if (!(stiffness>0 && stiffness<=1.2)) throw new IllegalArgumentException("Stiffness ratio must be >0 and <=1.2");
        double f=1.5*(1-0.001*(t-20))*Math.sqrt(stiffness)*(1+0.001*r.nextGaussian());
        double phase=r.nextDouble()*2*Math.PI;
        double[] x=new double[N];
        for(int i=0;i<N;i++) x[i]=Math.sin(2*Math.PI*f*i/FS+phase)+0.5*r.nextGaussian();
        return new Window(t,x);
    }
    static List<Window> demoCalibration(Random r) {
        List<Window> w=new ArrayList<>();
        for(int i=0;i<32;i++) w.add(simulate(r,5+30.0*i/31,1));
        return w;
    }
    static List<Window> demoMonitoring(Random r, double stiffness) {
        List<Window> w=new ArrayList<>();
        for(int i=0;i<24;i++) w.add(simulate(r,5+30*r.nextDouble(),stiffness));
        return w;
    }
    // Radix-2 FFT, mean removal and Hann window. Interpolate the largest in-band peak.
    static Peak peak(double[] x) {
        if (x==null || x.length!=N) throw new IllegalArgumentException("Expected exactly "+N+" samples per window");
        double mean=0;
        for(double v:x) { if(!Double.isFinite(v)) throw new IllegalArgumentException("Non-finite signal value"); mean+=v/N; }
        if(!Double.isFinite(mean)) throw new IllegalArgumentException("Signal overflow");
        double[] re=new double[N], im=new double[N]; double sq=0;
        for(int i=0;i<N;i++){double v=x[i]-mean; sq+=v*v/N;re[i]=v*(0.5-0.5*Math.cos(2*Math.PI*i/(N-1)));}
        double rms=Math.sqrt(sq);
        if(!Double.isFinite(rms)||rms<1e-6) throw new IllegalArgumentException("Flat or invalid sensor signal");
        for(int i=1,j=0;i<N;i++){int bit=N>>1;for(; (j&bit)!=0;bit>>=1)j^=bit;j^=bit;if(i<j){double tmp=re[i];re[i]=re[j];re[j]=tmp;}}
        for(int len=2;len<=N;len<<=1){double angle=-2*Math.PI/len;for(int base=0;base<N;base+=len){for(int j=0;j<len/2;j++){
            double c=Math.cos(angle*j),s=Math.sin(angle*j);int a=base+j,b=a+len/2;
            double vr=re[b]*c-im[b]*s,vi=re[b]*s+im[b]*c;
            re[b]=re[a]-vr;im[b]=im[a]-vi;re[a]+=vr;im[a]+=vi;
        }}}
        double[] p=new double[N/2+1];for(int i=0;i<p.length;i++){p[i]=re[i]*re[i]+im[i]*im[i];if(!Double.isFinite(p[i]))throw new IllegalArgumentException("FFT overflow");}
        int lo=(int)Math.ceil(FMIN*N/FS),hi=(int)Math.floor(FMAX*N/FS),k=lo;
        for(int i=lo+1;i<=hi;i++)if(p[i]>p[k])k=i;
        double[] band=Arrays.copyOfRange(p,lo,hi+1);Arrays.sort(band);
        double quality=p[k]/Math.max(1e-24,band[band.length/2]);
        if(!Double.isFinite(quality)||quality<12)throw new IllegalArgumentException("Weak spectral peak (research QA threshold)");
        if(k==lo||k==hi)throw new IllegalArgumentException("Peak at frequency band edge");
        double a=Math.log(Math.max(p[k-1],1e-24)),b=Math.log(Math.max(p[k],1e-24)),c=Math.log(Math.max(p[k+1],1e-24));
        double den=a-2*b+c;double delta=Math.abs(den)>1e-12?0.5*(a-c)/den:0;
        delta=Math.max(-0.5,Math.min(0.5,delta));
        return new Peak((k+delta)*FS/N,rms,quality);
    }
    static Baseline calibrate(List<Window> ws) {
        if(ws.size()<8)throw new IllegalArgumentException("Need at least 8 independently reviewed healthy windows");
        double st=0,sf=0,min=Double.POSITIVE_INFINITY,max=Double.NEGATIVE_INFINITY;double[] f=new double[ws.size()];
        for(int i=0;i<ws.size();i++){Window w=ws.get(i);if(!Double.isFinite(w.temperature))throw new IllegalArgumentException("Invalid calibration temperature");f[i]=peak(w.acceleration).hz;st+=w.temperature;sf+=f[i];min=Math.min(min,w.temperature);max=Math.max(max,w.temperature);}
        if(max-min<5)throw new IllegalArgumentException("Calibration requires at least 5 °C temperature span");
        double mt=st/ws.size(),mf=sf/ws.size(),cov=0,var=0;
        for(int i=0;i<ws.size();i++){double dt=ws.get(i).temperature-mt;cov+=dt*(f[i]-mf);var+=dt*dt;}
        double slope=cov/var,intercept=mf-slope*mt,sse=0;
        for(int i=0;i<ws.size();i++){double e=f[i]-(intercept+slope*ws.get(i).temperature);sse+=e*e;}
        if(!Double.isFinite(slope)||!Double.isFinite(intercept)||!Double.isFinite(sse))throw new IllegalArgumentException("Invalid temperature fit");
        return new Baseline(intercept,slope,Math.sqrt(sse/(ws.size()-2)),min,max,ws.size());
    }
    static Run analyze(Baseline baseline,List<Window> ws,String source) {
        Detector detector=new Detector();List<Result> rows=new ArrayList<>();int i=0;
        for(Window w:ws){i++;double expected=baseline.expected(w.temperature);try{
            if(!Double.isFinite(w.temperature)||w.temperature<baseline.minT||w.temperature>baseline.maxT)throw new IllegalArgumentException("Outside calibrated temperature range");
            if(!Double.isFinite(expected)||expected<=0)throw new IllegalArgumentException("Invalid expected frequency");
            // If healthy calibration variability is too large relative to the attention threshold,
            // suppress classification instead of pretending the thresholds resolve the baseline.
            if(3*baseline.residualHz/expected*100>=1)throw new IllegalArgumentException("Baseline scatter exceeds illustrative 1% resolution criterion");
            Peak p=peak(w.acceleration);double drop=100*(expected-p.hz)/expected;Level candidate=classify(Math.abs(drop));
            Level confirmed=detector.update(candidate);String note=drop<0?"Frequency increase":"Frequency decrease";
            rows.add(new Result(i,w.temperature,p.hz,expected,drop,p.rms,p.quality,candidate,confirmed,note));
        }catch(IllegalArgumentException ex){detector.update(Level.NO_DATA);rows.add(new Result(i,w.temperature,Double.NaN,expected,Double.NaN,Double.NaN,Double.NaN,Level.NO_DATA,Level.NO_DATA,ex.getMessage()));}}
        return new Run(baseline,source,Collections.unmodifiableList(new ArrayList<>(rows)));
    }
    // Strict research CSV: one header followed by consecutive fixed, evenly sampled windows.
    static List<Window> readCsv(InputStream stream)throws IOException{
        List<Window> ws=new ArrayList<>();
        try(BufferedReader br=new BufferedReader(new InputStreamReader(stream,StandardCharsets.UTF_8))){
            String line=br.readLine();if(line==null||!line.replace("\uFEFF","").trim().equalsIgnoreCase("temperature_c,acceleration"))throw new IOException("Required header: temperature_c,acceleration");
            double[] data=new double[N];int n=0,row=1;double t=0;
            while((line=br.readLine())!=null){row++;String[] cells=line.split(",",-1);if(cells.length!=2)throw new IOException("Expected 2 CSV columns at line "+row);
                try{double v=Double.parseDouble(cells[0].trim()),a=Double.parseDouble(cells[1].trim());if(!Double.isFinite(v))throw new NumberFormatException();if(n==0)t=v;else if(Math.abs(v-t)>1e-6)throw new IOException("Temperature must be constant within each 4096-sample window; line "+row);data[n++]=a;
                    if(n==N){ws.add(new Window(t,data));if(ws.size()>2000)throw new IOException("Maximum 2000 windows per file");data=new double[N];n=0;}
                }catch(NumberFormatException ex){throw new IOException("Invalid number at line "+row);}
            }
            if(n!=0)throw new IOException("Incomplete final window: "+n+" of "+N+" samples");
            if(ws.isEmpty())throw new IOException("No complete windows");
        }return ws;
    }
    static String fmt(double v,int places){return Double.isFinite(v)?String.format(Locale.ROOT,"%."+places+"f",v):"";}
    static void export(Run run,OutputStream out)throws IOException{
        try(BufferedWriter w=new BufferedWriter(new OutputStreamWriter(out,StandardCharsets.UTF_8))){
            w.write("source,window,temperature_c,measured_hz,expected_hz,signed_drop_percent,rms,peak_to_median_power,candidate,confirmed,note\n");
            for(Result r:run.rows){w.write(csv(run.source)+","+r.index+","+fmt(r.t,4)+","+fmt(r.measured,6)+","+fmt(r.expected,6)+","+fmt(r.drop,4)+","+fmt(r.rms,6)+","+fmt(r.quality,2)+","+r.candidate+","+r.confirmed+","+csv(r.note)+"\n");}
        }
    }
    static String csv(String s){return "\""+s.replace("\"","\"\"")+"\"";}
    static String summary(Run run){
        Baseline b=run.baseline;Map<Level,Long> counts=new EnumMap<>(Level.class);for(Level l:Level.values())counts.put(l,0L);
        double min=Double.POSITIVE_INFINITY,max=Double.NEGATIVE_INFINITY;for(Result r:run.rows){counts.merge(r.confirmed,1L,Long::sum);if(Double.isFinite(r.drop)){min=Math.min(min,r.drop);max=Math.max(max,r.drop);}}
        return "SABAN "+VERSION+"\nSource: "+run.source+"\nSampling: 100 Hz; 4096 samples/window; band 0.5–5 Hz\nBaseline: f = "+fmt(b.intercept,6)+" + ("+fmt(b.slope,7)+") × T; healthy windows="+b.count+"; residual SD="+fmt(b.residualHz,6)+" Hz; T range="+fmt(b.minT,2)+" to "+fmt(b.maxT,2)+" °C\nWindows: "+run.rows.size()+"; confirmed research indicators: "+counts+"\nSigned frequency-drop range (%): "+(Double.isFinite(min)?fmt(min,3)+" to "+fmt(max,3):"unavailable")+"\n"+DISCLAIMER;
    }
    static int checks;
    static void check(String name,boolean ok){if(!ok)throw new AssertionError(name);checks++;System.out.println("PASS  "+name);}
    static Level worst(Run run){return run.rows.stream().map(Result::confirmed).filter(l->l!=Level.NO_DATA).max(Comparator.naturalOrder()).orElse(Level.NO_DATA);}
    public static void main(String[] args)throws Exception{
        double[] x=new double[N];for(int i=0;i<N;i++)x[i]=Math.sin(2*Math.PI*1.53*i/FS)+3;check("FFT and DC removal",Math.abs(peak(x).hz-1.53)<.003);
        try{peak(new double[N]);throw new AssertionError("flat accepted");}catch(IllegalArgumentException ex){check("flat-line rejected",true);}x[1]=Double.NaN;try{peak(x);throw new AssertionError("NaN accepted");}catch(IllegalArgumentException ex){check("NaN rejected",true);}
        Random r=new Random(42);Baseline b=calibrate(demoCalibration(r));check("calibration slope",Math.abs(b.slope+.0015)<.00015);
        double[] stiffness={1,.96,.92,.85};Level[] levels={Level.NORMAL,Level.ATTENTION,Level.WARNING,Level.CRITICAL};for(int i=0;i<stiffness.length;i++){Run run=analyze(b,demoMonitoring(r,stiffness[i]),"SIMULATED");check("simulated stiffness ratio "+stiffness[i],worst(run)==levels[i]&&run.rows.stream().noneMatch(z->z.confirmed==Level.NO_DATA));}
        Detector d=new Detector();check("single spike unconfirmed",d.update(Level.CRITICAL)==Level.NORMAL);d.update(Level.WARNING);check("third qualifying window confirms lowest",d.update(Level.WARNING)==Level.WARNING);check("invalid window resets persistence",d.update(Level.NO_DATA)==Level.NO_DATA&&d.update(Level.WARNING)==Level.NORMAL);
        check("temperature extrapolation blocked",analyze(b,List.of(simulate(r,40,1)),"SIMULATED").rows.get(0).confirmed==Level.NO_DATA);
        Baseline noisy=new Baseline(b.intercept,b.slope,.03,b.minT,b.maxT,b.count);check("high baseline scatter blocked",analyze(noisy,List.of(simulate(r,20,1)),"SIMULATED").rows.get(0).confirmed==Level.NO_DATA);
        Window win=simulate(r,20,1);StringBuilder csv=new StringBuilder("temperature_c,acceleration\n");for(double v:win.acceleration)csv.append("20,").append(v).append('\n');List<Window> parsed=readCsv(new ByteArrayInputStream(csv.toString().getBytes(StandardCharsets.UTF_8)));check("CSV import exact window",parsed.size()==1&&Arrays.equals(parsed.get(0).acceleration,win.acceleration));ByteArrayOutputStream out=new ByteArrayOutputStream();export(analyze(b,parsed,"IMPORTED CSV"),out);check("CSV export",new String(out.toByteArray(),StandardCharsets.UTF_8).split("\n").length==2);try{readCsv(new ByteArrayInputStream("temperature_c,acceleration\n20,1\n".getBytes(StandardCharsets.UTF_8)));throw new AssertionError("incomplete accepted");}catch(IOException ex){check("incomplete window rejected",true);}
        System.out.println("ALL "+checks+" ENGINE TESTS PASSED (JVM, synthetic data)");
    }
}
