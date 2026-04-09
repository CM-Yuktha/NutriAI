import { useCallback, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Upload, Camera, Image as ImageIcon, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ImageUploadProps {
  onImageSelect: (base64: string) => void;
  isLoading?: boolean;
}

export function ImageUpload({ onImageSelect, isLoading }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setPreview(base64);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleAnalyze = () => {
    if (preview) {
      const base64Data = preview.split(",")[1];
      onImageSelect(base64Data);
    }
  };

  const clearPreview = () => {
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  return (
    <Card className="relative overflow-visible" data-testid="image-upload-container">
      <div className="p-6 md:p-8">
        {!preview ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`
              relative min-h-[320px] md:min-h-[400px] rounded-2xl
              border-2 border-dashed transition-all duration-300 ease-out
              flex flex-col items-center justify-center gap-6 p-8
              ${isDragging 
                ? "border-primary bg-primary/5 scale-[1.02]" 
                : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30"
              }
            `}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            data-testid="upload-dropzone"
          >
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/5 rounded-full blur-3xl animate-float" />
              <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-secondary/5 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
            </div>

            {/* Icon */}
            <motion.div
              animate={{ y: isDragging ? -10 : 0 }}
              className="relative"
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                <Upload className="w-10 h-10 text-primary" />
              </div>
              <motion.div
                animate={{ scale: isDragging ? 1.2 : 1, opacity: isDragging ? 1 : 0 }}
                className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl"
              />
            </motion.div>

            {/* Text */}
            <div className="text-center space-y-2 relative z-10">
              <h3 className="text-xl font-semibold font-display">
                {isDragging ? "Drop your food image here" : "Upload or capture food"}
              </h3>
              <p className="text-muted-foreground max-w-sm">
                Drag and drop your food image, or use the buttons below to upload or take a photo
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap gap-3 justify-center relative z-10">
              <Button
                onClick={() => cameraInputRef.current?.click()}
                className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg shadow-primary/25"
                data-testid="button-take-photo"
              >
                <Camera className="w-4 h-4" />
                Take Photo
              </Button>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="gap-2 glass border-white/20"
                data-testid="button-upload-image"
              >
                <ImageIcon className="w-4 h-4" />
                Upload Image
              </Button>
            </div>

            {/* Hidden inputs */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
              data-testid="input-file"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
              data-testid="input-camera"
            />
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            {/* Preview image */}
            <div className="relative rounded-2xl overflow-hidden group">
              <img
                src={preview}
                alt="Food preview"
                className="w-full h-[300px] md:h-[400px] object-cover"
                data-testid="image-preview"
              />
              
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              
              {/* Clear button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={clearPreview}
                disabled={isLoading}
                className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm"
                data-testid="button-clear-preview"
              >
                <X className="w-4 h-4" />
              </Button>

              {/* Analyze button */}
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <Button
                  onClick={handleAnalyze}
                  disabled={isLoading}
                  className="w-full gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-xl shadow-primary/30 h-12 text-lg font-medium"
                  data-testid="button-analyze"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Utensils className="w-5 h-5" />
                      Analyze Food
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </Card>
  );
}

function Utensils(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  );
}
