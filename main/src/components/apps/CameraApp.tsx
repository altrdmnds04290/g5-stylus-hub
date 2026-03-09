import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Camera, SwitchCamera, Download } from "lucide-react";

interface CameraAppProps {
  onClose: () => void;
}

const CameraApp = ({ onClose }: CameraAppProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [facing, setFacing] = useState<"user" | "environment">("environment");
  const [error, setError] = useState<string | null>(null);

  const startCamera = async (facingMode: string) => {
    try {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
      setError(null);
    } catch {
      setError("Camera access denied or not available");
    }
  };

  useEffect(() => {
    startCamera(facing);
    return () => { stream?.getTracks().forEach((t) => t.stop()); };
  }, [facing]);

  const takePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    setPhoto(canvas.toDataURL("image/png"));
  };

  const savePhoto = () => {
    if (!photo) return;
    const a = document.createElement("a");
    a.href = photo;
    a.download = `nexus-photo-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col">
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-3">
        <Button variant="ghost" size="icon" className="text-white" onClick={onClose}>
          <X className="w-6 h-6" />
        </Button>
        <Button variant="ghost" size="icon" className="text-white" onClick={() => setFacing(facing === "user" ? "environment" : "user")}>
          <SwitchCamera className="w-6 h-6" />
        </Button>
      </div>

      {error ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground text-center px-8">{error}</p>
        </div>
      ) : photo ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          <img src={photo} alt="Captured" className="max-w-full max-h-[70vh] object-contain rounded-lg" />
          <div className="flex gap-4 mt-6">
            <Button variant="outline" onClick={() => setPhoto(null)}>Retake</Button>
            <Button className="glow-primary" onClick={savePhoto}>
              <Download className="w-4 h-4 mr-2" /> Save
            </Button>
          </div>
        </div>
      ) : (
        <>
          <video ref={videoRef} autoPlay playsInline muted className="flex-1 object-cover" />
          <div className="absolute bottom-8 left-0 right-0 flex justify-center">
            <button onClick={takePhoto} className="w-18 h-18 rounded-full border-4 border-white bg-white/20 flex items-center justify-center active:scale-90 transition-transform">
              <Camera className="w-8 h-8 text-white" />
            </button>
          </div>
        </>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraApp;
