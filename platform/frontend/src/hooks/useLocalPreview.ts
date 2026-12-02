import { useState, useEffect, useRef, useCallback } from 'react';

export interface LocalPreviewState {
  stream: MediaStream | null;
  volumeLevel: number;
  isCameraEnabled: boolean;
  isMicrophoneEnabled: boolean;
  selectedCameraId: string;
  selectedMicrophoneId: string;
  selectedSpeakerId: string;
  cameras: MediaDeviceInfo[];
  microphones: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
  permissionDenied: { camera: boolean; microphone: boolean };
  hasHardware: { camera: boolean; microphone: boolean };
  isLoading: boolean;
  toggleCamera: () => void;
  toggleMicrophone: () => void;
  setCameraDevice: (deviceId: string) => void;
  setMicrophoneDevice: (deviceId: string) => void;
  setSpeakerDevice: (deviceId: string) => void;
  cleanupPreview: () => void;
}

export function useLocalPreview(): LocalPreviewState {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [volumeLevel, setVolumeLevel] = useState<number>(0);
  const [isCameraEnabled, setIsCameraEnabled] = useState<boolean>(true);
  const [isMicrophoneEnabled, setIsMicrophoneEnabled] = useState<boolean>(true);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [selectedMicrophoneId, setSelectedMicrophoneId] = useState<string>('');
  const [selectedSpeakerId, setSelectedSpeakerId] = useState<string>('');
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([]);
  const [speakers, setSpeakers] = useState<MediaDeviceInfo[]>([]);
  const [permissionDenied, setPermissionDenied] = useState({ camera: false, microphone: false });
  const [hasHardware, setHasHardware] = useState({ camera: true, microphone: true });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const isCameraEnabledRef = useRef<boolean>(true);
  const isMicrophoneEnabledRef = useRef<boolean>(true);
  const initSeqRef = useRef<number>(0);
  const inFlightRef = useRef<Promise<void> | null>(null);

  // Sync ref with state
  useEffect(() => {
    isCameraEnabledRef.current = isCameraEnabled;
  }, [isCameraEnabled]);

  useEffect(() => {
    isMicrophoneEnabledRef.current = isMicrophoneEnabled;
  }, [isMicrophoneEnabled]);

  // Helper to enumerate media devices
  const updateDeviceList = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      if (!isMountedRef.current) return;

      const cams = devices.filter((d) => d.kind === 'videoinput');
      const mics = devices.filter((d) => d.kind === 'audioinput');
      const spks = devices.filter((d) => d.kind === 'audiooutput');

      setCameras(cams);
      setMicrophones(mics);
      setSpeakers(spks);
      setHasHardware({ camera: cams.length > 0, microphone: mics.length > 0 });

      if (cams.length > 0) {
        setSelectedCameraId((prev) => prev || cams[0].deviceId);
      }
      if (mics.length > 0) {
        setSelectedMicrophoneId((prev) => prev || mics[0].deviceId);
      }
      if (spks.length > 0) {
        setSelectedSpeakerId((prev) => prev || spks[0].deviceId);
      }
    } catch (err) {
      console.warn('[OMEN:Preview] Failed to enumerate devices:', err);
    }
  }, []);

  // Teardown audio analysis pipeline
  const stopAudioAnalysis = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (analyserRef.current) {
      analyserRef.current.disconnect();
      analyserRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setVolumeLevel(0);
  }, []);

  // Setup Web Audio AnalyserNode for microphone volume metering
  const setupAudioAnalysis = useCallback((audioTrack: MediaStreamTrack) => {
    stopAudioAnalysis();
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.5;
      analyserRef.current = analyser;

      const tempStream = new MediaStream([audioTrack]);
      const source = audioCtx.createMediaStreamSource(tempStream);
      source.connect(analyser);

      const bufferLength = analyser.fftSize;
      const dataArray = new Uint8Array(bufferLength);
      let lastVolume = -1;
      let lastUpdateTs = 0;

      const updateMeter = (now: number) => {
        if (!isMountedRef.current || !analyserRef.current) return;
        if (now - lastUpdateTs >= 50) {
          if (audioContextRef.current?.state === 'suspended') {
            audioContextRef.current.resume().catch(() => {});
          }
          analyserRef.current.getByteTimeDomainData(dataArray);

          let sumSquares = 0;
          for (let i = 0; i < bufferLength; i++) {
            const centered = (dataArray[i] - 128) / 128;
            sumSquares += centered * centered;
          }
          const rms = Math.sqrt(sumSquares / bufferLength);
          const normalized = rms < 0.008 ? 0 : Math.min(100, Math.round(rms * 350));
          if (normalized !== lastVolume) {
            lastVolume = normalized;
            setVolumeLevel(normalized);
          }
          lastUpdateTs = now;
        }

        animationFrameRef.current = requestAnimationFrame(updateMeter);
      };

      updateMeter(performance.now());
    } catch (err) {
      console.warn('[OMEN:Preview] AudioContext setup failed:', err);
    }
  }, [stopAudioAnalysis]);

  // Completely release preview stream and Web Audio
  const cleanupPreview = useCallback(() => {
    initSeqRef.current += 1;
    stopAudioAnalysis();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
      setStream(null);
    }
  }, [stopAudioAnalysis]);

  // Acquire or switch media stream with permissive fallback
  const initializeMedia = useCallback(async (cameraId?: string, micId?: string): Promise<boolean> => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setIsLoading(false);
      return false;
    }

    const seq = ++initSeqRef.current;

    // Wait for any previous in-flight getUserMedia attempt to finish releasing hardware
    if (inFlightRef.current) {
      await inFlightRef.current.catch(() => {});
      if (seq !== initSeqRef.current || !isMountedRef.current) {
        return false;
      }
    }

    setIsLoading(true);

    // Stop existing tracks before acquiring new ones
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    stopAudioAnalysis();

    const videoConstraints: MediaTrackConstraints | boolean = cameraId
      ? { deviceId: { exact: cameraId }, width: { ideal: 1280 }, height: { ideal: 720 } }
      : { width: { ideal: 1280 }, height: { ideal: 720 } };

    const audioConstraints: MediaTrackConstraints | boolean = micId
      ? { deviceId: { exact: micId }, echoCancellation: true, noiseSuppression: true }
      : { echoCancellation: true, noiseSuppression: true };

    let newStream: MediaStream | null = null;
    let camDenied = false;
    let micDenied = false;
    let camMissing = false;
    let micMissing = false;

    // Helper to classify getUserMedia errors
    const handleCaptureError = (err: unknown, kind: 'video' | 'audio' | 'both') => {
      const isDenied = err instanceof Error && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
      const isNotFound = err instanceof Error && (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError');

      if (kind === 'video' || kind === 'both') {
        if (isDenied) camDenied = true;
        if (isNotFound) camMissing = true;
      }
      if (kind === 'audio' || kind === 'both') {
        if (isDenied) micDenied = true;
        if (isNotFound) micMissing = true;
      }
    };

    const acquirePromise = (async () => {
      // 1. Attempt both video and audio
      try {
        newStream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: audioConstraints,
        });
      } catch (err: unknown) {
        handleCaptureError(err, 'both');

        // 2. Try Video-Only if audio failed or denied
        try {
          newStream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
          // Video succeeded; only audio failed
          camDenied = false;
          camMissing = false;
        } catch (videoErr: unknown) {
          handleCaptureError(videoErr, 'video');

          // 3. Try Audio-Only if video failed or denied
          try {
            newStream = await navigator.mediaDevices.getUserMedia({ video: false, audio: audioConstraints });
            // Audio succeeded; only video failed
            micDenied = false;
            micMissing = false;
          } catch (audioErr: unknown) {
            handleCaptureError(audioErr, 'audio');
            newStream = null;
          }
        }
      }
    })();

    inFlightRef.current = acquirePromise;
    await acquirePromise;
    if (inFlightRef.current === acquirePromise) {
      inFlightRef.current = null;
    }

    if (seq !== initSeqRef.current || !isMountedRef.current) {
      (newStream as MediaStream | null)?.getTracks().forEach((t) => t.stop());
      return false;
    }

    setPermissionDenied({ camera: camDenied, microphone: micDenied });
    setHasHardware((prev) => ({
      camera: camMissing ? false : prev.camera,
      microphone: micMissing ? false : prev.microphone,
    }));

    if (newStream) {
      const activeStream = newStream as MediaStream;
      streamRef.current = activeStream;
      setStream(activeStream);

      const videoTrack = activeStream.getVideoTracks()[0];
      const audioTrack = activeStream.getAudioTracks()[0];

      if (videoTrack) {
        videoTrack.enabled = isCameraEnabledRef.current;
      } else {
        isCameraEnabledRef.current = false;
        setIsCameraEnabled(false);
      }
      if (audioTrack) {
        audioTrack.enabled = isMicrophoneEnabledRef.current;
        setupAudioAnalysis(audioTrack);
      } else {
        isMicrophoneEnabledRef.current = false;
        setIsMicrophoneEnabled(false);
      }
    } else {
      streamRef.current = null;
      setStream(null);
      isCameraEnabledRef.current = false;
      setIsCameraEnabled(false);
    }

    await updateDeviceList();
    setIsLoading(false);
    return newStream !== null;
  }, [setupAudioAnalysis, stopAudioAnalysis, updateDeviceList]);

  // Initial mount lifecycle
  useEffect(() => {
    isMountedRef.current = true;
    initializeMedia();

    const handleDeviceChange = () => {
      updateDeviceList();
    };

    navigator.mediaDevices?.addEventListener('devicechange', handleDeviceChange);

    return () => {
      isMountedRef.current = false;
      cleanupPreview();
      navigator.mediaDevices?.removeEventListener('devicechange', handleDeviceChange);
    };
  }, [initializeMedia, cleanupPreview, updateDeviceList]);

  // Toggle Camera
  const toggleCamera = useCallback(() => {
    const videoTrack = streamRef.current?.getVideoTracks()[0];
    if (videoTrack) {
      const next = !isCameraEnabled;
      videoTrack.enabled = next;
      isCameraEnabledRef.current = next;
      setIsCameraEnabled(next);
      return;
    }

    // If no video track exists yet (e.g. camera was busy on mount), clicking turns it on and retries acquisition
    if (!isCameraEnabled) {
      isCameraEnabledRef.current = true;
      setIsCameraEnabled(true);
      void initializeMedia(selectedCameraId || undefined, selectedMicrophoneId || undefined);
    } else {
      isCameraEnabledRef.current = false;
      setIsCameraEnabled(false);
    }
  }, [isCameraEnabled, initializeMedia, selectedCameraId, selectedMicrophoneId]);

  // Toggle Microphone
  const toggleMicrophone = useCallback(() => {
    if (!streamRef.current) return;
    const audioTrack = streamRef.current.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !isMicrophoneEnabled;
      setIsMicrophoneEnabled(!isMicrophoneEnabled);
      if (isMicrophoneEnabled) {
        setVolumeLevel(0);
      }
    }
  }, [isMicrophoneEnabled]);

  // Switch Camera Device with state rollback on failure
  const setCameraDevice = useCallback(async (deviceId: string) => {
    const previous = selectedCameraId;
    setSelectedCameraId(deviceId);
    try {
      const success = await initializeMedia(deviceId, selectedMicrophoneId);
      if (!success) {
        console.warn('[OMEN:Preview] Camera switch failed, rolling back to previous');
        setSelectedCameraId(previous);
      }
    } catch (err) {
      console.warn('[OMEN:Preview] Camera switch failed, rolling back to previous:', err);
      setSelectedCameraId(previous);
    }
  }, [initializeMedia, selectedCameraId, selectedMicrophoneId]);

  // Switch Microphone Device with state rollback on failure
  const setMicrophoneDevice = useCallback(async (deviceId: string) => {
    const previous = selectedMicrophoneId;
    setSelectedMicrophoneId(deviceId);
    try {
      const success = await initializeMedia(selectedCameraId, deviceId);
      if (!success) {
        console.warn('[OMEN:Preview] Microphone switch failed, rolling back to previous');
        setSelectedMicrophoneId(previous);
      }
    } catch (err) {
      console.warn('[OMEN:Preview] Microphone switch failed, rolling back to previous:', err);
      setSelectedMicrophoneId(previous);
    }
  }, [initializeMedia, selectedCameraId, selectedMicrophoneId]);

  // Switch Speaker Device
  const setSpeakerDevice = useCallback((deviceId: string) => {
    setSelectedSpeakerId(deviceId);
  }, []);

  return {
    stream,
    volumeLevel,
    isCameraEnabled,
    isMicrophoneEnabled,
    selectedCameraId,
    selectedMicrophoneId,
    selectedSpeakerId,
    cameras,
    microphones,
    speakers,
    permissionDenied,
    hasHardware,
    isLoading,
    toggleCamera,
    toggleMicrophone,
    setCameraDevice,
    setMicrophoneDevice,
    setSpeakerDevice,
    cleanupPreview,
  };
}

