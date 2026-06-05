import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useVideo } from '../context/VideoContext';
import { 
  Camera, 
  CameraOff, 
  RefreshCw, 
  Zap, 
  Sparkles, 
  BrainCircuit, 
  Square, 
  Wand2, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  UploadCloud, 
  CheckCircle, 
  Play 
} from 'lucide-react';

const CAPTION_PROMPTS = [
  "Cyberpunk dream of Tokyo gridlines.",
  "Deep neural simulation testing synthetic vibes.",
  "Quantum bio-reactor releasing positive electromagnetic waves.",
  "Glitch aesthetics of a broken holographic display."
];

export default function RecordCreate() {
  const navigate = useNavigate();
  const { linkingContext, createResponseVideo, setLinkingContext } = useVideo();

  const [isRecording, setIsRecording] = useState(false);
  const [activeFilter, setActiveFilter] = useState('Cyberpunk');
  const [recordTime, setRecordTime] = useState(0);
  const [generatedCaption, setGeneratedCaption] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [iaLoading, setIaLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // Pre-populate response details if clicking Link Button
  useEffect(() => {
    if (linkingContext) {
      setGeneratedCaption(`Responding to @${linkingContext.author.username}'s stream: "${linkingContext.title}". Connecting the loop! #vibechain #${activeFilter.toLowerCase()}`);
      setCustomTitle(`Resonance with @${linkingContext.author.username}`);
    }
  }, [linkingContext]);

  // Camera & Recording Stream State
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraLoading, setIsCameraLoading] = useState(true);

  // Recording Blobs
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordedBlobUrl, setRecordedBlobUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPosted, setIsPosted] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const filters = ['Cyberpunk', 'Hologram', 'Aesthetic', 'Plasma', 'Chroma'];

  // Automatically start camera on mount or facingMode toggle
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    setIsCameraLoading(true);
    setCameraError(null);

    async function startCamera() {
      try {
        // Stop any old tracks first
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }

        const constraints: MediaStreamConstraints = {
          video: {
            facingMode: facingMode,
            width: { ideal: 720 },
            height: { ideal: 1280 }
          },
          audio: true // Request audio
        };

        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints)
          .catch(async () => {
            // Fallback to video only if no microphone is available or allowed
            return await navigator.mediaDevices.getUserMedia({ video: { facingMode } });
          });

        activeStream = mediaStream;
        setStream(mediaStream);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err: any) {
        console.error('Camera initialization error', err);
        setCameraError(
          err.name === 'NotAllowedError' 
            ? 'Camera and microphone permissions were denied. Please enable them in your settings.' 
            : 'No camera devices detected. Please make sure your camera is connected.'
        );
      } finally {
        setIsCameraLoading(false);
      }
    }

    startCamera();

    // Clean up tracks on unmount or retry
    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  // Handle Recording Timer
  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordTime(t => t + 1);
      }, 1000);
    } else {
      setRecordTime(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Handle Real Video Recording (MediaRecorder API)
  const toggleRecording = () => {
    if (!stream) return;

    if (isRecording) {
      // STOP recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
    } else {
      // START recording
      setRecordedBlobUrl(null);
      setIsPosted(false);
      chunksRef.current = [];

      try {
        const options = { mimeType: 'video/webm;codecs=vp9,opus' };
        let recorder: MediaRecorder;
        
        try {
          recorder = new MediaRecorder(stream, options);
        } catch (e) {
          // Fallback if vp9/webm is not supported (e.g. Safari / iOS)
          recorder = new MediaRecorder(stream);
        }

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            chunksRef.current.push(event.data);
          }
        };

        recorder.onstop = () => {
          const completeBlob = new Blob(chunksRef.current, { type: 'video/webm' });
          const url = URL.createObjectURL(completeBlob);
          setRecordedBlobUrl(url);
        };

        mediaRecorderRef.current = recorder;
        setMediaRecorder(recorder);
        recorder.start(10); // gather data every 10ms
        setIsRecording(true);
      } catch (err) {
        console.error('Failed to start MediaRecorder', err);
        // Fallback to simple UI state changes if browser is highly sandboxed
        setIsRecording(true);
        setTimeout(() => {
          setIsRecording(false);
          setRecordedBlobUrl('https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-fashion-photography-34545-large.mp4');
        }, 5000);
      }
    }
  };

  const handleTransmitting = async () => {
    setIsSaving(true);
    try {
      const friendlyTitle = customTitle || (linkingContext 
        ? `Cooperative Resonance` 
        : `${activeFilter} Alignment Sequence`);

      const finalBlobUrl = recordedBlobUrl || 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-fashion-photography-34545-large.mp4';

      await createResponseVideo(
        friendlyTitle,
        generatedCaption || `Custom sync under ${activeFilter} filters.`,
        finalBlobUrl,
        activeFilter
      );

      setIsSaving(false);
      setIsPosted(true);

      setTimeout(() => {
        setRecordedBlobUrl(null);
        setIsPosted(false);
        setCustomTitle('');
        setGeneratedCaption('');
        navigate('/');
      }, 1500);
    } catch (error) {
      console.error('Error posting video chunk', error);
      setIsSaving(false);
    }
  };

  const toggleFacingMode = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const generateAiCaption = () => {
    setIaLoading(true);
    setTimeout(() => {
      const randomPrompt = CAPTION_PROMPTS[Math.floor(Math.random() * CAPTION_PROMPTS.length)];
      setGeneratedCaption(`[AI OPTIMIZED] ${randomPrompt} #vibechain #creative #neon `);
      setIaLoading(false);
    }, 1200);
  };

  return (
    <div className="h-full w-full bg-black text-white relative flex flex-col justify-between overflow-hidden">
      
      {/* Top Controls Overlay */}
      <div className="absolute top-8 left-0 right-0 z-40 px-6 py-4 flex items-center justify-between bg-gradient-to-b from-black/90 via-black/40 to-transparent">
        <div className="flex items-center space-x-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse animate-duration-1000" />
          <span className="text-xs uppercase tracking-widest font-mono text-white/90">
            {isRecording 
              ? `REC 00:${recordTime.toString().padStart(2, '0')}` 
              : recordedBlobUrl 
                ? 'PREVIEWING RENDER' 
                : 'STUDIO ACTIVE'}
          </span>
        </div>
        
        <div className="flex items-center space-x-3">
          {!recordedBlobUrl && (
            <>
              <button 
                onClick={toggleFacingMode} 
                className="p-2.5 glass rounded-full hover:bg-white/10 active:scale-95 transition-all text-white/80"
                title="Switch Camera Orientation"
              >
                <RefreshCw size={16} />
              </button>
              <button 
                onClick={() => setIsMuted(!isMuted)} 
                className={`p-2.5 glass rounded-full hover:bg-white/10 active:scale-95 transition-all ${isMuted ? 'text-white/40' : 'text-neon-pink'}`}
                title={isMuted ? 'Unmute Mic' : 'Mute Mic'}
              >
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </>
          )}
        </div>
      </div>

      {linkingContext && (
        <div className="absolute top-24 left-4 right-4 z-40 glass p-3 border-l-4 border-neon-pink bg-black/80 rounded-r-xl flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full border border-neon-pink p-0.5">
              <img src={linkingContext.author.avatar} className="w-full h-full rounded-full object-cover" />
            </div>
            <div>
              <span className="text-[8px] uppercase tracking-widest text-neon-pink font-black block">Linking Chain Response</span>
              <span className="text-[10px] text-white/95 font-mono font-medium block truncate max-w-[200px]">
                to @{linkingContext.author.username}'s stream
              </span>
            </div>
          </div>
          <button 
            onClick={() => setLinkingContext(null)} 
            className="text-white/40 hover:text-white text-[9px] font-mono px-2 py-1 bg-white/5 rounded"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Main Viewfinder Section */}
      <div className="flex-1 relative w-full h-full flex items-center justify-center p-4">
        
        {/* Neon camera corner brackets layout */}
        <div className="absolute inset-0 border border-white/5 pointer-events-none z-30">
          <div className="absolute top-10 left-10 w-6 h-6 border-t-2 border-l-2 border-neon-pink" />
          <div className="absolute top-10 right-10 w-6 h-6 border-t-2 border-r-2 border-neon-pink" />
          <div className="absolute bottom-28 left-10 w-6 h-6 border-b-2 border-l-2 border-neon-pink" />
          <div className="absolute bottom-28 right-10 w-6 h-6 border-b-2 border-r-2 border-neon-pink" />
        </div>

        {/* Dynamic Holographic Scan Lines Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent w-full h-[40%] pointer-events-none animate-bounce z-20" />

        {/* Dynamic Glowing Radial Ambient Grid Background for depth */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(157,0,255,0.08)_0%,transparent_70%)] pointer-events-none" />

        {/* Viewfinder Content Canvas */}
        <div className="w-[100%] h-[90%] rounded-3xl overflow-hidden glass border border-white/10 relative bg-[#090909] flex items-center justify-center">
          
          <AnimatePresence mode="wait">
            {recordedBlobUrl ? (
              /* PREVIEW PORT */
              <motion.div
                key="preview-vessel"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute inset-0 w-full h-full bg-black flex flex-col justify-between"
              >
                <video
                  ref={previewVideoRef}
                  src={recordedBlobUrl}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  className="w-full h-full object-cover"
                />
              </motion.div>
            ) : isCameraLoading ? (
              /* LOADING STREAM SENSOR */
              <motion.div
                key="loading-sensor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center space-y-4 p-8 z-30"
              >
                <div className="relative w-16 h-16 mx-auto">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                    className="w-full h-full rounded-full border-2 border-dashed border-neon-pink"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="text-neon-pink animate-pulse" size={24} />
                  </div>
                </div>
                <p className="text-xs uppercase tracking-widest text-white/50 font-mono">Syncing lens matrix...</p>
              </motion.div>
            ) : cameraError ? (
              /* PERMISSION OR ACCESS BLOCKED SCREEN */
              <motion.div
                key="error-sensor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center p-8 space-y-4 z-30 max-w-xs"
              >
                <div className="p-4 bg-neon-pink/10 rounded-full mx-auto w-16 h-16 flex items-center justify-center border border-neon-pink/30">
                  <CameraOff className="text-neon-pink" size={28} />
                </div>
                <h3 className="font-display text-sm tracking-wider uppercase text-white">Camera Interface Denied/Missing</h3>
                <p className="text-[10px] text-white/50 leading-relaxed font-light">
                  {cameraError}
                </p>
                <button 
                  onClick={() => setFacingMode(facingMode)} 
                  className="px-4 py-2 border border-neon-pink/30 hover:border-neon-pink text-neon-pink font-bold rounded-lg text-[9px] uppercase tracking-widest bg-neon-pink/10 transition-all active:scale-95"
                >
                  Reconnect Sensors
                </button>
              </motion.div>
            ) : (
              /* LIVE STREAM ATTACH PANEL */
              <motion.div
                key="stream-vessel"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 w-full h-full"
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform scale-x-[-1]"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* REAL-TIME GLASSMORPHISM OVERLAY FILTERS */}
          <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden mix-blend-overlay">
            {/* Cyberpunk high contrast neon shift */}
            {activeFilter === 'Cyberpunk' && (
              <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/20 via-transparent to-neon-purple/25 backdrop-blur-[0.5px]" />
            )}

            {/* Hologram scanlines & cyan noise */}
            {activeFilter === 'Hologram' && (
              <div className="absolute inset-0 bg-gradient-to-tr from-[#00ffff]/15 via-transparent to-transparent backdrop-brightness-[1.1] backdrop-contrast-110">
                <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0),rgba(0,0,0,1)),repeating-linear-gradient(0deg,rgba(0,0,0,0.1),rgba(0,0,0,0.1)_2px,rgba(255,255,255,0.1)_2px,rgba(255,255,255,0.1)_4px)]" />
              </div>
            )}

            {/* Aesthetic warm sunset glow */}
            {activeFilter === 'Aesthetic' && (
              <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 via-transparent to-[#ff00ff]/10 backdrop-blur-[1px]" />
            )}

            {/* Plasma high-energy fluorescent visual */}
            {activeFilter === 'Plasma' && (
              <div className="absolute inset-0 bg-gradient-to-bl from-green-500/10 via-[#6a00ff]/15 to-transparent backdrop-hue-rotate-15" />
            )}

            {/* Chroma vintage chromatic aberration shift */}
            {activeFilter === 'Chroma' && (
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-transparent to-blue-500/5 backdrop-contrast-125" />
            )}
          </div>

          {/* Additional Glass Overlay Framed Badge for visual luxury */}
          <div className="absolute bottom-4 left-4 z-20 glass px-3 py-1.5 rounded-xl border-white/5 flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-500 animate-ping' : 'bg-neon-pink'}`} />
            <span className="text-[9px] uppercase tracking-widest font-black text-white/90">
              {activeFilter} Filter
            </span>
          </div>

          {/* Prompt Sync Indicator for Interactive Atmosphere */}
          {generatedCaption && !recordedBlobUrl && (
            <div className="absolute top-16 left-4 right-4 z-20 glass p-3 border-neon-pink/20 bg-black/50 rounded-xl max-w-sm ml-auto mr-auto pointer-events-none">
              <span className="text-[8px] uppercase tracking-widest text-neon-pink font-black block mb-1">SCRIPT PROTOCOL LOCKED</span>
              <p className="text-[9px] text-white/80 italic font-mono truncate">{generatedCaption}</p>
            </div>
          )}
        </div>
      </div>

      {/* Video Filter Strips and AI Assistant Drawer */}
      <div className="z-10 p-6 space-y-4 bg-gradient-to-t from-black to-black/90 border-t border-white/5 pb-24">
        
        {/* Render Preview Context OR Default Live Mode */}
        {recordedBlobUrl ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Review and Broadcasting Panel */}
            <div className="glass p-4 rounded-2xl border-neon-pink/20 space-y-4 bg-black/60 shadow-[0_0_30px_rgba(255,0,255,0.1)]">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <UploadCloud className="text-neon-pink" size={16} />
                  <span className="text-[10px] uppercase font-black tracking-widest text-[#ff00ff]">Broadcast Console</span>
                </div>
                <button 
                  onClick={() => setRecordedBlobUrl(null)} 
                  className="flex items-center space-x-1 text-[8px] uppercase text-white/50 tracking-widest font-black"
                >
                  <RotateCcw size={10} />
                  <span>Retry loop</span>
                </button>
              </div>

               {/* Custom Title Input */}
              <div className="space-y-2">
                <label className="text-[8px] uppercase tracking-widest text-white/40 block">Transmission Title</label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={linkingContext ? 'Enter response title...' : 'Enter transmission title...'}
                  className="w-full bg-white/5 hover:bg-white/10 active:border-neon-pink text-[10px] font-mono text-white/80 px-3 py-2.5 rounded-xl focus:outline-none border border-white/5 focus:border-neon-pink"
                />
              </div>

              {/* Input for the custom prompt or show AI description */}
              <div className="space-y-2">
                <label className="text-[8px] uppercase tracking-widest text-white/40 block">Vibe Transmission Tags & Label</label>
                <textarea
                  value={generatedCaption}
                  onChange={(e) => setGeneratedCaption(e.target.value)}
                  placeholder="Enter metadata taglines..."
                  className="w-full bg-white/5 hover:bg-white/10 active:border-neon-pink text-[10px] font-mono text-white/80 p-3 rounded-xl focus:outline-none border border-white/5 focus:border-neon-pink"
                  rows={2}
                />
              </div>

              {isPosted ? (
                <div className="flex items-center justify-center space-x-2 text-emerald-500 py-2">
                  <CheckCircle size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">TRANSMISSION ESTABLISHED MATCH!</span>
                </div>
              ) : (
                <button
                  onClick={handleTransmitting}
                  disabled={isSaving}
                  className="w-full py-3 bg-gradient-to-r from-neon-pink to-neon-purple text-white text-[10px] uppercase font-bold tracking-widest rounded-xl neon-glow flex items-center justify-center space-x-2"
                >
                  {isSaving ? (
                    <>
                      <div className="w-3 h-3 rounded-full border-2 border-dashed border-white animate-spin" />
                      <span>POLISHING NEURAL SEED...</span>
                    </>
                  ) : (
                    <>
                      <span>SYNC TO VIBECHAIN NETWORK</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          /* LIVE VIEW SLIDES */
          <>
            {/* Filters Selector Strip */}
            <div className="flex space-x-2 overflow-x-auto pb-2 no-scrollbar">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] uppercase font-black tracking-wider transition-all border ${
                    activeFilter === f
                      ? 'border-neon-pink bg-neon-pink/20 text-white'
                      : 'border-white/5 bg-white/5 text-white/40 hover:text-white/60'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* AI Script Synthesizer Module */}
            <div className="glass p-4 rounded-2xl border-neon-pink/20 space-y-3 bg-black/60 shadow-[0_0_20px_rgba(255,0,255,0.05)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <BrainCircuit size={16} className="text-neon-pink" />
                  <span className="text-[10px] uppercase font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-pink to-white">
                    Vibe AI Script Optimizer
                  </span>
                </div>
                
                <button
                  onClick={generateAiCaption}
                  disabled={iaLoading}
                  className="p-1.5 bg-neon-pink/20 hover:bg-neon-pink/30 hover:text-white transition-all rounded-lg text-neon-pink text-[9px] font-bold uppercase tracking-wider flex items-center space-x-1"
                >
                  <Wand2 size={10} />
                  <span>{iaLoading ? 'Optimizing...' : 'Synthesize Script'}</span>
                </button>
              </div>

              <AnimatePresence mode="wait">
                {generatedCaption ? (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[10px] text-white/80 italic font-medium tracking-tight bg-white/5 p-3 rounded-xl border border-white/10"
                  >
                    {generatedCaption}
                  </motion.div>
                ) : (
                  <p className="text-[9px] text-white/40 font-light leading-relaxed">
                    Need an attention-grabbing social story setup? Launch the script synthesizer to analyze recent viral vectors instantly.
                  </p>
                )}
              </AnimatePresence>
            </div>

            {/* Action Record Trigger Bar */}
            <div className="flex justify-center items-center space-x-8 pt-2">
              <button className="text-white/40 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest invisible">
                Caption
              </button>

              {/* Central Trigger Action Button */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={toggleRecording}
                className={`w-18 h-18 rounded-full border-4 flex items-center justify-center transition-all ${
                  isRecording 
                    ? 'border-red-600 bg-red-600/20' 
                    : 'border-neon-pink bg-neon-pink/20 shadow-[0_0_25px_rgba(255,0,255,0.4)]'
                }`}
                title={isRecording ? 'Stop Recording' : 'Start Recording'}
              >
                {isRecording ? (
                  <Square size={20} className="text-red-500 fill-current animate-pulse" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-neon-pink neon-glow" />
                )}
              </motion.button>

              <button className="text-white/40 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest invisible">
                Sync audio
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
