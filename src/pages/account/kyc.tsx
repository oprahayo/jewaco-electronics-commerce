import { useState, useRef, useCallback } from 'react';
import { useNavigate } from "react-router";
import { ArrowLeft, MapPin, Camera, CheckCircle, AlertCircle, Loader2, RefreshCw, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/jewaco/BottomNav';
type Step = 'intro' | 'location' | 'selfie' | 'review' | 'submitted';
interface LocationData {
  lat: number;
  lng: number;
  accuracy: number;
  address?: string;
}
export default function KYCPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('intro');
  const [location, setLocation] = useState<LocationData | null>(null);
  const [locationError, setLocationError] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);
  const [selfieDataUrl, setSelfieDataUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // --- Location ---
  const requestLocation = () => {
    setLocationLoading(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(async pos => {
      const {
        latitude: lat,
        longitude: lng,
        accuracy
      } = pos.coords;
      setLocation({
        lat,
        lng,
        accuracy
      });
      setLocationLoading(false);
      setStep('selfie');
    }, err => {
      setLocationLoading(false);
      if (err.code === 1) setLocationError('Location permission denied. Please allow location access and try again.');else if (err.code === 2) setLocationError('Unable to determine your location. Please try again.');else setLocationError('Location request timed out. Please try again.');
    }, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    });
  };

  // --- Camera ---
  const startCamera = useCallback(async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: {
            ideal: 640
          },
          height: {
            ideal: 640
          }
        }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      if (err.name === 'NotAllowedError') setCameraError('Camera permission denied. Please allow camera access.');else setCameraError('Unable to access camera. Please try again.');
    }
  }, []);
  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };
  const captureSelfie = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setSelfieDataUrl(dataUrl);
    stopCamera();
    setStep('review');
  };
  const retakeSelfie = () => {
    setSelfieDataUrl(null);
    setStep('selfie');
    startCamera();
  };
  const handleSubmit = () => {
    setStep('submitted');
  };
  return <>
      <title>KYC Verification — Jewaco</title>
      <div className="app-shell pb-safe">
        <div className="sticky top-0 z-30 bg-white border-b border-border flex items-center px-4 h-14">
          <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted mr-2">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-[16px] font-bold flex-1">Identity Verification</h1>
          {/* Step indicator */}
          <div className="flex items-center gap-1">
            {(['location', 'selfie', 'review'] as const).map((s, i) => <div key={s} className={`w-2 h-2 rounded-full transition-colors ${step === s ? 'bg-primary' : ['submitted', 'review'].includes(step) && i < 2 ? 'bg-primary' : step === 'review' && i < 2 ? 'bg-primary' : 'bg-gray-200'}`} />)}
          </div>
        </div>

        <div className="overflow-y-auto px-4 py-6">

          {/* INTRO */}
          {step === 'intro' && <div className="space-y-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={36} className="text-primary" />
                </div>
                <h2 className="text-[20px] font-black text-foreground mb-2">Verify Your Identity</h2>
                <p className="text-[14px] text-muted-foreground leading-relaxed">
                  Complete KYC to unlock full access — higher order limits, faster checkout, and trusted buyer status.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-border p-4 space-y-3">
                <h3 className="text-[14px] font-bold">What you'll need:</h3>
                {[{
              icon: MapPin,
              label: 'Live Location',
              desc: 'We capture your GPS coordinates once'
            }, {
              icon: Camera,
              label: 'Selfie Photo',
              desc: 'A clear photo of your face'
            }].map(item => <div key={item.label} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                      <item.icon size={18} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold">{item.label}</p>
                      <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>)}
              </div>

              <div className="bg-blue-50 rounded-xl p-3">
                <p className="text-[11px] text-blue-700">
                  🔒 Your data is encrypted and only used for identity verification. We never share your information with third parties.
                </p>
              </div>

              <Button onClick={() => setStep('location')} className="w-full h-14 rounded-2xl text-[16px] font-black bg-primary hover:bg-blue-700">
                Start Verification
              </Button>
            </div>}

          {/* LOCATION */}
          {step === 'location' && <div className="space-y-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin size={36} className="text-primary" />
                </div>
                <h2 className="text-[20px] font-black mb-2">Share Your Location</h2>
                <p className="text-[14px] text-muted-foreground">
                  We need your live GPS location to verify your identity. This is a one-time capture.
                </p>
              </div>

              {locationError && <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
                  <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-[12px] text-red-700">{locationError}</p>
                </div>}

              <div className="bg-white rounded-2xl border border-border p-4">
                <p className="text-[13px] text-muted-foreground text-center mb-4">
                  When prompted, tap <strong>"Allow"</strong> to share your location
                </p>
                <Button onClick={requestLocation} disabled={locationLoading} className="w-full h-14 rounded-2xl text-[15px] font-black bg-primary hover:bg-blue-700">
                  {locationLoading ? <><Loader2 size={20} className="mr-2 animate-spin" /> Getting Location...</> : <><MapPin size={20} className="mr-2" /> Allow Location Access</>}
                </Button>
              </div>

              <p className="text-center text-[11px] text-muted-foreground">
                Your coordinates are encrypted and stored securely
              </p>
            </div>}

          {/* SELFIE */}
          {step === 'selfie' && <div className="space-y-4">
              <div className="text-center">
                <h2 className="text-[20px] font-black mb-1">Take a Selfie</h2>
                <p className="text-[13px] text-muted-foreground">
                  Look directly at the camera in good lighting
                </p>
              </div>

              {location && <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 flex items-center gap-2">
                  <CheckCircle size={14} className="text-green-600" />
                  <p className="text-[12px] text-green-700 font-medium">
                    Location captured · {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                  </p>
                </div>}

              {cameraError && <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
                  <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-[12px] text-red-700">{cameraError}</p>
                </div>}

              {/* Camera viewfinder */}
              <div className="relative bg-gray-900 rounded-2xl overflow-hidden" style={{
            aspectRatio: '1/1'
          }}>
                <video ref={videoRef} className={`w-full h-full object-cover scale-x-[-1] ${cameraActive ? 'block' : 'hidden'}`} playsInline muted />
                <canvas ref={canvasRef} className="hidden" />

                {!cameraActive && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <Camera size={40} className="text-gray-500" />
                    <p className="text-gray-400 text-[13px]">Camera not active</p>
                  </div>}

                {/* Face guide overlay */}
                {cameraActive && <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-48 h-56 border-2 border-white/60 rounded-full" />
                  </div>}
              </div>

              {!cameraActive ? <Button onClick={startCamera} className="w-full h-14 rounded-2xl text-[15px] font-black bg-primary hover:bg-blue-700">
                  <Camera size={20} className="mr-2" /> Open Camera
                </Button> : <div className="flex gap-3">
                  <Button variant="outline" onClick={stopCamera} className="flex-1 h-14 rounded-2xl text-[14px] font-bold border-2">
                    Cancel
                  </Button>
                  <Button onClick={captureSelfie} className="flex-1 h-14 rounded-2xl text-[15px] font-black bg-primary hover:bg-blue-700">
                    <Camera size={20} className="mr-2" /> Capture
                  </Button>
                </div>}

              <p className="text-center text-[11px] text-muted-foreground">
                Ensure your face is clearly visible and well-lit
              </p>
            </div>}

          {/* REVIEW */}
          {step === 'review' && <div className="space-y-4">
              <div className="text-center">
                <h2 className="text-[20px] font-black mb-1">Review & Submit</h2>
                <p className="text-[13px] text-muted-foreground">Confirm your details before submitting</p>
              </div>

              {/* Selfie preview */}
              {selfieDataUrl && <div className="relative">
                  <div className="rounded-2xl overflow-hidden border-2 border-primary" style={{
              aspectRatio: '1/1'
            }}>
                    <img src={selfieDataUrl} alt="Your selfie" className="w-full h-full object-cover scale-x-[-1]" />
                  </div>
                  <button onClick={retakeSelfie} className="absolute top-3 right-3 bg-white rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-md text-[12px] font-semibold">
                    <RefreshCw size={12} /> Retake
                  </button>
                </div>}

              {/* Location summary */}
              {location && <div className="bg-white rounded-2xl border border-border p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                      <MapPin size={18} className="text-green-600" />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold">Location Captured</p>
                      <p className="text-[11px] text-muted-foreground font-mono">
                        {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                      </p>
                      <p className="text-[10px] text-muted-foreground">Accuracy: ±{Math.round(location.accuracy)}m</p>
                    </div>
                  </div>
                </div>}

              <div className="bg-blue-50 rounded-xl p-3">
                <p className="text-[11px] text-blue-700">
                  By submitting, you confirm that the selfie is a real photo of you taken right now, and the location is your current location.
                </p>
              </div>

              <Button onClick={handleSubmit} className="w-full h-14 rounded-2xl text-[16px] font-black bg-primary hover:bg-blue-700">
                <Upload size={20} className="mr-2" /> Submit for Review
              </Button>
            </div>}

          {/* SUBMITTED */}
          {step === 'submitted' && <div className="text-center space-y-4 pt-8">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle size={44} className="text-green-500" />
              </div>
              <h2 className="text-[22px] font-black">Submitted!</h2>
              <p className="text-[14px] text-muted-foreground leading-relaxed">
                Your KYC submission is under review. Our team will verify your identity within <strong>24 hours</strong>.
              </p>
              <div className="bg-white rounded-2xl border border-border p-4 text-left space-y-2">
                <p className="text-[13px] font-bold">What happens next?</p>
                {['Admin reviews your selfie and location', 'You receive a notification when approved', 'Your account is marked as Verified'].map((item, i) => <div key={i} className="flex items-start gap-2">
                    <span className="w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                    <p className="text-[12px] text-muted-foreground">{item}</p>
                  </div>)}
              </div>
              <Button onClick={() => navigate('/account')} className="w-full h-12 rounded-2xl text-[14px] font-bold bg-primary hover:bg-blue-700">
                Back to Account
              </Button>
            </div>}
        </div>

        <BottomNav />
      </div>
    </>;
}
