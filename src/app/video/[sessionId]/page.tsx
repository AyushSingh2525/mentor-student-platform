
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

const API_URL = "http://127.0.0.1:8000";

function VideoCallContent() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

  const [status, setStatus] = useState("Not connected");
  const [error, setError] = useState("");
  const [joined, setJoined] = useState(false);
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);

  function sendMessage(message: object) {
    const socket = socketRef.current;

    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(message));
    }
  }

  async function flushCandidates() {
    const peer = peerRef.current;

    if (!peer?.remoteDescription) return;

    const candidates = [...pendingCandidatesRef.current];
    pendingCandidatesRef.current = [];

    for (const candidate of candidates) {
      await peer.addIceCandidate(candidate);
    }
  }

  function createPeerConnection() {
    if (peerRef.current) return peerRef.current;

    const peer = new RTCPeerConnection({
      iceServers: [
        {
          urls: "stun:stun.l.google.com:19302",
        },
      ],
    });

    peerRef.current = peer;

    localStreamRef.current?.getTracks().forEach((track) => {
      peer.addTrack(track, localStreamRef.current!);
    });

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        sendMessage({
          type: "ice-candidate",
          candidate: event.candidate.toJSON(),
        });
      }
    };

    peer.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
        setRemoteConnected(true);
      }
    };

    peer.onconnectionstatechange = () => {
      if (peer.connectionState === "connected") {
        setStatus("Video call connected");
      } else if (peer.connectionState === "connecting") {
        setStatus("Connecting video...");
      } else if (peer.connectionState === "failed") {
        setStatus("Connection failed. TURN server may be required.");
      } else if (peer.connectionState === "disconnected") {
        setStatus("Connection interrupted");
      } else if (peer.connectionState === "closed") {
        setStatus("Call ended");
      }
    };

    return peer;
  }

  async function handleSignal(message: {
    type: string;
    offer?: RTCSessionDescriptionInit;
    answer?: RTCSessionDescriptionInit;
    candidate?: RTCIceCandidateInit;
  }) {
    if (message.type === "peer-joined") {
      const peer = createPeerConnection();

      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);

      sendMessage({
        type: "offer",
        offer,
      });

      setStatus("Calling mentor/student...");
    }

    if (message.type === "offer" && message.offer) {
      const peer = createPeerConnection();

      await peer.setRemoteDescription(
        new RTCSessionDescription(message.offer)
      );

      await flushCandidates();

      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);

      sendMessage({
        type: "answer",
        answer,
      });

      setStatus("Answer sent. Connecting...");
    }

    if (message.type === "answer" && message.answer) {
      const peer = peerRef.current;

      if (!peer) return;

      await peer.setRemoteDescription(
        new RTCSessionDescription(message.answer)
      );

      await flushCandidates();
    }

    if (message.type === "ice-candidate" && message.candidate) {
      const peer = peerRef.current;

      if (!peer?.remoteDescription) {
        pendingCandidatesRef.current.push(message.candidate);
      } else {
        await peer.addIceCandidate(message.candidate);
      }
    }

    if (message.type === "peer-disconnected") {
      setRemoteConnected(false);
      setStatus("Other participant disconnected");
    }

    if (message.type === "hangup") {
      setStatus("Other participant ended the call");
      stopMedia();
    }
  }

  async function joinCall() {
    setError("");
    setStatus("Requesting camera and microphone...");

    try {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      localStreamRef.current = stream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      const socket = new WebSocket(
        `ws://127.0.0.1:8000/video/ws/${sessionId}`
      );

      socketRef.current = socket;

      socket.onopen = () => {
        socket.send(
          JSON.stringify({
            type: "auth",
            token,
          })
        );
      };

      socket.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);

          if (message.type === "joined") {
            setJoined(true);
            setStatus("Waiting for the other participant...");
            return;
          }

          await handleSignal(message);
        } catch (err) {
          console.error("Signaling error:", err);
          setError("A video connection error occurred.");
        }
      };

      socket.onerror = () => {
        setError("WebSocket connection failed.");
        setStatus("Connection error");
      };

      socket.onclose = (event) => {
        if (event.code !== 1000) {
          setStatus(`Disconnected: ${event.reason || "Connection closed"}`);
        }
        setJoined(false);
      };
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Camera or microphone access failed."
      );
      setStatus("Unable to join call");
      stopMedia();
    }
  }

  function stopMedia() {
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }

    peerRef.current?.close();
    peerRef.current = null;

    setRemoteConnected(false);
    setJoined(false);
  }

  function endCall() {
    sendMessage({ type: "hangup" });
    socketRef.current?.close(1000, "Call ended");
    socketRef.current = null;

    stopMedia();
    setStatus("Call ended");
  }

  function toggleMic() {
    const track = localStreamRef.current?.getAudioTracks()[0];

    if (track) {
      track.enabled = !track.enabled;
      setMicOn(track.enabled);
    }
  }

  function toggleCamera() {
    const track = localStreamRef.current?.getVideoTracks()[0];

    if (track) {
      track.enabled = !track.enabled;
      setCameraOn(track.enabled);
    }
  }

  useEffect(() => {
    return () => {
      socketRef.current?.close();
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      peerRef.current?.close();
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#080D19] p-6 text-white">
      <div className="mx-auto max-w-6xl">

        <div className="flex flex-wrap justify-between gap-4 border-b border-slate-700 pb-5">
          <div>
            <h1 className="text-2xl font-bold">
              Mentor<span className="text-cyan-400">Connect.</span>
            </h1>
            <p className="mt-2 text-slate-400">
              Video Call — Session {sessionId}
            </p>
          </div>

          <button
            onClick={() => window.history.back()}
            className="rounded-lg bg-slate-700 px-4 py-2"
          >
            Back
          </button>
        </div>

        <p className="mt-5 text-cyan-400">{status}</p>

        {error && (
          <p className="mt-3 rounded-lg bg-red-500/10 p-3 text-red-400">
            {error}
          </p>
        )}

        <div className="mt-6 grid gap-5 md:grid-cols-2">

          <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#101827]">
            <div className="p-3 font-semibold">Your Camera</div>
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="aspect-video w-full bg-black object-cover"
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#101827]">
            <div className="p-3 font-semibold">Other Participant</div>
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="aspect-video w-full bg-black object-cover"
            />

            {!remoteConnected && (
              <p className="p-3 text-sm text-slate-400">
                Waiting for the other participant...
              </p>
            )}
          </div>

        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">

          {!joined ? (
            <button
              onClick={joinCall}
              className="rounded-lg bg-cyan-600 px-6 py-3 font-semibold hover:bg-cyan-500"
            >
              Join Video Call
            </button>
          ) : (
            <>
              <button
                onClick={toggleMic}
                className="rounded-lg bg-slate-700 px-5 py-3"
              >
                {micOn ? "Mute Microphone" : "Unmute Microphone"}
              </button>

              <button
                onClick={toggleCamera}
                className="rounded-lg bg-slate-700 px-5 py-3"
              >
                {cameraOn ? "Turn Camera Off" : "Turn Camera On"}
              </button>

              <button
                onClick={endCall}
                className="rounded-lg bg-red-600 px-6 py-3 font-semibold hover:bg-red-500"
              >
                End Call
              </button>
            </>
          )}

        </div>

      </div>
    </main>
  );
}

export default function VideoCallPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080D19] p-8 text-white">
          Loading Video Call...
        </div>
      }
    >
      <VideoCallContent />
    </Suspense>
  );
}
