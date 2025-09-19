// Updated AudioRecorder.tsx
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from 'reactstrap';
import { SvgIcon } from '../../../../shared/icons';

interface AudioRecorderProps {
  onDirectSend: (audioFile: File) => Promise<void>;
  onCancel: () => void;
  disabled?: boolean;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onDirectSend, onCancel, disabled = false }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [shouldSendAfterStop, setShouldSendAfterStop] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach((track) => track.stop());
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setIsRecording(false);
        
        // If we should send after stopping, do it now
        if (shouldSendAfterStop) {
          setShouldSendAfterStop(false);
          const audioFile = new File([blob], `recording-${Date.now()}.mp3`, { type: 'audio/mp3' });
          await onDirectSend(audioFile);
          URL.revokeObjectURL(url);
          // Reset everything
          setAudioBlob(null);
          setAudioUrl(null);
          setIsRecording(false);
          setIsPaused(false);
          setRecordingTime(0);
          setIsPlaying(false);
          mediaRecorderRef.current = null;
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setIsPaused(false);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const pauseResumeRecording = () => {
    if (mediaRecorderRef.current) {
      if (isPaused) {
        // Resume recording
        mediaRecorderRef.current.resume();
        setIsPaused(false);
        timerRef.current = setInterval(() => {
          setRecordingTime((prev) => prev + 1);
        }, 1000);
      } else {
        // Pause recording
        mediaRecorderRef.current.pause();
        setIsPaused(true);
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      }
    }
  };


  const deleteAudio = () => {
    // Stop any ongoing recording
    if (mediaRecorderRef.current && (isRecording || isPaused)) {
      mediaRecorderRef.current.stop();
    }
    
    // Clean up audio data
    setAudioBlob(null);
    setAudioUrl(null);
    setIsRecording(false);
    setIsPaused(false);
    setRecordingTime(0);
    setIsPlaying(false);
    setShouldSendAfterStop(false);
    
    // Clear timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // Stop media stream
    if (mediaRecorderRef.current?.stream) {
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
    mediaRecorderRef.current = null;
  };

  const playPauseAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSend = useCallback(async () => {
    // WhatsApp-like behavior: Send current recording and clean up
    if (isRecording || isPaused || audioBlob) {
      // If currently recording or paused, we need to stop and get the current audio
      if ((isRecording || isPaused) && mediaRecorderRef.current) {
        setShouldSendAfterStop(true);
        mediaRecorderRef.current.stop();
        setIsRecording(false);
        setIsPaused(false);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      } else if (audioBlob) {
        // If we already have the audioBlob, send it
        const audioFile = new File([audioBlob], `recording-${Date.now()}.mp3`, { type: 'audio/mp3' });
        await onDirectSend(audioFile);
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        deleteAudio();
      }
    }
  }, [audioBlob, onDirectSend, audioUrl, isRecording, isPaused]);

  const handleCancel = () => {
    deleteAudio();
    onCancel();
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current?.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      }
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  // UI state helpers
  const showRecordButton = !isRecording && !audioBlob && !isPaused;
  const showRecordingControls = isRecording || isPaused;
  const showPlaybackControls = !isRecording && !isPaused && audioBlob;
  const showAudioPreview = isRecording || isPaused || audioBlob;

  return (
    <div className="audio-recorder-interface">
      {showAudioPreview && (
        <div className="audio-preview">
          <div className="waveform-placeholder">
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
            <div className={`wave-bar ${isRecording && !isPaused ? 'active' : ''}`}></div>
          </div>
          <span className="recording-time">{formatTime(recordingTime)}</span>
          {audioBlob && !isRecording && (
            <audio
              ref={audioRef}
              src={audioUrl || ''}
              onEnded={handleAudioEnded}
              onPause={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              className="hidden-audio"
            />
          )}
        </div>
      )}

      <div className="audio-controls">
        {/* Record Button - Only show when not recording and no audio */}
        {showRecordButton && (
          <Button 
            className="record-btn" 
            onClick={startRecording} 
            size="lg" 
            disabled={disabled}
            title="Start Recording"
          >
            <SvgIcon className="audio-icon" iconId="mic" />
          </Button>
        )}

        {/* Recording Controls - Show during recording */}
        {showRecordingControls && (
          <>
            {/* WhatsApp-like: Show play button on left when paused */}
            {isPaused && audioBlob && (
              <Button 
                className="audio-play-btn" 
                onClick={playPauseAudio} 
                size="sm" 
                disabled={disabled}
                title={isPlaying ? 'Pause Preview' : 'Play Preview'}
              >
                <SvgIcon className="audio-icon" iconId={isPlaying ? 'pause' : 'play'} />
              </Button>
            )}

            <Button
              className="audio-pause-btn"
              disabled={disabled}
              onClick={pauseResumeRecording}
              size="lg"
              title={isPaused ? 'Resume Recording' : 'Pause Recording'}
            >
              <SvgIcon
                className="audio-icon"
                iconId={isPaused ? 'play' : 'pause'}
              />
            </Button>

            <Button 
              className="audio-send-btn" 
              onClick={handleSend} 
              size="sm" 
              disabled={disabled}
              title="Send Recording"
            >
              <SvgIcon className="audio-icon" iconId="send-btn" />
            </Button>

            <Button 
              className="audio-delete-btn" 
              onClick={deleteAudio} 
              size="sm"
              title="Delete Recording"
            >
              <SvgIcon className="audio-icon" iconId="delete" />
            </Button>
          </>
        )}

        {/* Playback Controls - Show when recording is complete */}
        {showPlaybackControls && (
          <>
            <Button 
              className="audio-replay-btn" 
              onClick={playPauseAudio} 
              size="sm" 
              disabled={disabled}
              title={isPlaying ? 'Pause Playback' : 'Play Recording'}
            >
              <SvgIcon className="audio-icon" iconId={isPlaying ? 'pause' : 'play'} />
            </Button>

            <Button 
              className="audio-delete-btn" 
              onClick={deleteAudio} 
              size="sm"
              title="Delete Recording"
            >
              <SvgIcon className="audio-icon" iconId="delete" />
            </Button>

            <Button 
              className="audio-send-btn" 
              onClick={handleSend} 
              size="sm" 
              disabled={disabled}
              title="Send Recording"
            >
              <SvgIcon className="audio-icon" iconId="send-btn" />
            </Button>
          </>
        )}
      </div>

      <Button 
        className="audio-cancel-btn" 
        onClick={handleCancel} 
        size="sm" 
        disabled={disabled}
        title="Cancel Recording"
      >
        Cancel
      </Button>
    </div>
  );
};

export default AudioRecorder;