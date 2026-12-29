import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { downloadReport, summarize } from "../services/interviewReport";
import {
  FaMicrophone,
  FaStop,
  FaPaperPlane,
  FaVideo,
  FaVideoSlash,
  FaVolumeUp,
} from "react-icons/fa";
import toast from "react-hot-toast";
import { interviewAPI } from "../services/api";
import mediaPipeService from "../services/mediapipe.service";

const CandidateInterview = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState("details"); // details, interview, completed, terminated
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    jobRole: "",
    difficulty: "medium",
  });
  const [interviewId, setInterviewId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(
    "Tell me about yourself and why you're interested in this role."
  );
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [questionsRemaining, setQuestionsRemaining] = useState(0);
  const [answer, setAnswer] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [lastScore, setLastScore] = useState(null);
  const [showScore, setShowScore] = useState(false);
  const [questionResults, setQuestionResults] = useState([]);
  const [recognition, setRecognition] = useState(null);
  const [proctoringWarning, setProctoringWarning] = useState(null);
  const [terminationReason, setTerminationReason] = useState("");

  // MediaPipe & WebRTC states
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [liveMetrics, setLiveMetrics] = useState({
    engagement: 100,
    confidence: 100,
    eyeContact: 100,
    posture: 100,
    overallScore: 100,
  });

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const metricsIntervalRef = useRef(null);
  const secondPersonSinceRef = useRef(null);
  const isTerminatedRef = useRef(false);
  const stepRef = useRef(step);
  const tabSwitchCountRef = useRef(0);
  const noFaceSinceRef = useRef(null);
  const noEyeContactSinceRef = useRef(null);
  const terminateInterviewRef = useRef(null);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const [finalReport, setFinalReport] = useState(null);
  const savePdf = report => {
    try {
      downloadReport(report);
    } catch (error) {
      console.error("PDF creation failed", error);
      toast.error("Your answers are saved. Use Download PDF to retry.");
    }
  };

  useEffect(() => {
    const sessionId = new URLSearchParams(location.search).get("session");
    if (!sessionId) return;

    let cancelled = false;
    const loadSession = async () => {
      try {
        const response = await interviewAPI.getSession(sessionId);
        if (cancelled) return;
        const data = response.data?.data;
        if (!data) throw new Error("Interview session unavailable");
        setInterviewId(data.interviewId);
        const history = data.previousAnswers || [];
        setQuestionResults(history);
        setFormData(prev => ({ ...prev, name: data.candidateName, jobRole: data.jobRole, difficulty: data.difficulty }));
        if (data.completed) {
          setFinalReport({
            candidateName: data.candidateName, jobRole: data.jobRole, difficulty: data.difficulty,
            generatedAt: data.updatedAt, questions: history, ...summarize(history),
          });
          setStep("completed");
          return;
        }
        setCurrentQuestion(data.question);
        setQuestionNumber(data.questionNumber || 1);
        setTotalQuestions(data.totalQuestions || 10);
        setQuestionsRemaining(Math.max(0, (data.totalQuestions || 10) - (data.questionNumber || 1)));
        setStep("interview");
        speakText(data.question);
      } catch (error) {
        if (cancelled) return;
        toast.error(error.response?.data?.message || "Unable to open interview session");
        navigate("/candidate/dashboard");
      }
    };
    loadSession();
    return () => { cancelled = true; };
  }, [location.search, navigate]);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const startInterview = async (e) => {
    e.preventDefault();
    if (isStarting || new URLSearchParams(location.search).get("session")) return;

    if (!formData.name || !formData.email || !formData.jobRole) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setIsStarting(true);
      const interviewData = {
        candidateName: formData.name,
        candidateEmail: formData.email,
        jobRole: formData.jobRole,
        difficulty: formData.difficulty,
      };

      const response = await interviewAPI.start(interviewData);

      // 4. Check backend response safely
      const data = response?.data?.data;
      if (!data) {
        throw new Error("Invalid response received from server");
      }

      const { interviewId, question, questionNumber, totalQuestions: total } = data;

      setInterviewId(interviewId);
      setCurrentQuestion(question);
      setQuestionNumber(questionNumber);
      setTotalQuestions(total || 15);
      setQuestionsRemaining((total || 15) - 1);
      setStep("interview");

      toast.success(`Interview started! ${total || 15} questions ahead...`);
      speakText(question);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed to start interview");
    } finally {
      setIsStarting(false);
    }
  };

  const submitAnswer = async () => {
    if (isSubmitting || isRecording || pendingQuestion || isTerminatedRef.current) return;
    if (!answer.trim()) {
      toast.error("Please provide an answer");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        questionNumber,
        textAnswer: answer,
      };

      if (isVideoEnabled) {
        const analytics = mediaPipeService.getDetailedAnalytics();
        if (analytics) {
          payload.engagementScore = analytics.averageEngagement;
          payload.confidenceScore = analytics.averageConfidence;
          payload.eyeContactPercent = analytics.eyeContactPercent;
          payload.postureScore = analytics.averagePosture;
          payload.overallBehaviorScore = analytics.overallScore;
        }
      }

      const response = await interviewAPI.submitAnswer(interviewId, payload);
      if (isTerminatedRef.current) return;
      const data = response?.data?.data;
      if (!response?.data?.success || data?.questionNumber !== questionNumber || !data.evaluation) {
        throw new Error("Answer submission was not confirmed.");
      }
      const { evaluation, nextQuestion, hasMoreQuestions, interviewCompleted, questionsRemaining } = data;
      if (!interviewCompleted && (!hasMoreQuestions || nextQuestion?.questionNumber !== questionNumber + 1 ||
          !nextQuestion.question?.trim())) {
        throw new Error("The next question was not confirmed.");
      }

      const questionEntry = {
        questionNumber,
        question: currentQuestion,
        answer: answer,
        score: Number(evaluation.score ?? 0),
        technicalAccuracy: evaluation.technicalAccuracy ?? evaluation.answerAccuracy,
        coverage: evaluation.coverage,
        feedback: evaluation.feedback || "No detailed feedback provided.",
      };

      const updatedResults = [...questionResults, questionEntry];
      setQuestionResults(updatedResults);

      setLastScore(evaluation);
      setShowScore(true);
      toast.success(`Score: ${evaluation.score}/100`, { duration: 10000 });

      if (interviewCompleted) {
        const report = {
          candidateName: formData.name, jobRole: formData.jobRole, difficulty: formData.difficulty,
          generatedAt: new Date().toISOString(), questions: updatedResults, ...summarize(updatedResults),
        };
        setFinalReport(report);
        setStep("completed");
        savePdf(report);

        if (isVideoEnabled) {
          mediaPipeService.stop();
          setIsVideoEnabled(false);
        }

        toast.success("Interview completed. Your report is ready.");
      } else if (hasMoreQuestions) {
        setPendingQuestion({ ...nextQuestion, questionsRemaining });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed to submit answer");
    } finally {
      setIsSubmitting(false);
    }
  };

  const continueInterview = () => {
    if (!pendingQuestion || isTerminatedRef.current) return;
    setCurrentQuestion(pendingQuestion.question);
    setQuestionNumber(pendingQuestion.questionNumber);
    setQuestionsRemaining(pendingQuestion.questionsRemaining);
    setPendingQuestion(null);
    setShowScore(false);
    setAnswer("");
    if (isVideoEnabled) mediaPipeService.reset();
    speakText(pendingQuestion.question);
  };

  // 1. Guard against empty string + browser support check
  const speakText = (text) => {
    if (!text) return;

    if (!("speechSynthesis" in window)) {
      toast.error("Text-to-speech is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel(); // Cancel any ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN"; // Set default TTS voice language
    utterance.rate = 0.95;

    utterance.onstart = () => setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    window.speechSynthesis.speak(utterance);
  };

  const startRecording = () => {
    if (!recognition) {
      toast.error("Speech Recognition is unavailable. Please use Chrome, Edge, or Safari.");
      return;
    }

    // 3. Cancel TTS before starting speech recognition
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    }

    // 2. Safely handle InvalidStateError if user clicks Record rapidly
    try {
      recognition.start();
    } catch (err) {
      if (err.name === "InvalidStateError") {
        console.warn("Recognition already in progress or stopped. Restarting...");
        // Try to abort and restart
        try {
          recognition.abort();
          setTimeout(() => {
            recognition.start();
          }, 100);
        } catch (e) {
          toast.error("Unable to start microphone. Please try again.");
        }
      } else {
        console.error("Error starting recognition:", err);
        toast.error("Unable to start microphone. Make sure you've granted microphone permissions.");
      }
    }
  };

  const stopRecording = () => {
    if (recognition) {
      recognition.stop();
    }
  };

  const viewReport = () => {
    navigate(`/interview/${interviewId}/report`, { state: { finalReport } });
  };

  const terminateInterview = (reason = "Proctoring requirements were not met.") => {
    if (isTerminatedRef.current) return;

    isTerminatedRef.current = true;
    mediaPipeService.stop();
    if (recognition) recognition.abort();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsVideoEnabled(false);
    setProctoringWarning(null);
    setTerminationReason(reason);
    setStep("terminated");
    toast.error(`Interview terminated: ${reason}`, {
      duration: 8000,
    });
  };

  terminateInterviewRef.current = terminateInterview;

  const handleProctoringMetrics = (metrics) => {
    setLiveMetrics(metrics);
    if (isTerminatedRef.current || stepRef.current !== "interview") return;

    const now = Date.now();
    if (!metrics.isFaceDetected) {
      noFaceSinceRef.current ||= now;
    } else {
      noFaceSinceRef.current = null;
    }

    if (metrics.isFaceDetected && metrics.isLookingAway) {
      noEyeContactSinceRef.current ||= now;
    } else {
      noEyeContactSinceRef.current = null;
    }

    const noFaceSeconds = noFaceSinceRef.current
      ? Math.floor((now - noFaceSinceRef.current) / 1000)
      : 0;
    const noEyeContactSeconds = noEyeContactSinceRef.current
      ? Math.floor((now - noEyeContactSinceRef.current) / 1000)
      : 0;
    const secondsRemaining = Math.max(0, 10 - Math.max(noFaceSeconds, noEyeContactSeconds));

    if (noFaceSeconds >= 10 || noEyeContactSeconds >= 10) {
      terminateInterview(
        noFaceSeconds >= 10
          ? "No face was detected in the camera view for 10 seconds."
          : "Eye contact was not detected for 10 seconds."
      );
      return;
    }

    if (noFaceSinceRef.current || noEyeContactSinceRef.current) {
      setProctoringWarning({
        secondsRemaining,
        reason: noFaceSinceRef.current ? "No face detected" : "Please look at the camera",
      });
    } else if (!secondPersonSinceRef.current && tabSwitchCountRef.current === 0) {
      setProctoringWarning(null);
    }
  };

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden || stepRef.current !== "interview" || isTerminatedRef.current) return;

      tabSwitchCountRef.current += 1;
      const switchCount = tabSwitchCountRef.current;

      if (switchCount >= 3) {
        terminateInterviewRef.current("You switched tabs three times.");
      } else {
        setProctoringWarning({
          secondsRemaining: 0,
          reason: `Tab switch detected (${switchCount}/3)`,
        });
        toast.error(`Warning: tab switching is not allowed. ${3 - switchCount} switch${3 - switchCount === 1 ? "" : "es"} remaining.`, { duration: 5000 });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  const handleFaceCount = (faceCount) => {
    if (isTerminatedRef.current || step !== "interview") return;

    if (faceCount > 1) {
      if (!secondPersonSinceRef.current) {
        secondPersonSinceRef.current = Date.now();
        setProctoringWarning({ secondsRemaining: 10 });
      }

      const elapsedSeconds = Math.floor(
        (Date.now() - secondPersonSinceRef.current) / 1000
      );
      const secondsRemaining = Math.max(0, 10 - elapsedSeconds);
      setProctoringWarning({ secondsRemaining });

      if (secondsRemaining === 0) {
        terminateInterview("Another person remained in the camera view for 10 seconds.");
      }
      return;
    }

    secondPersonSinceRef.current = null;
    setProctoringWarning(null);
  };

  const toggleVideo = async () => {
    if (!isVideoEnabled) {
      try {
        const result = await mediaPipeService.initialize(
          videoRef.current,
          canvasRef.current,
          handleProctoringMetrics,
          handleFaceCount
        );

        if (result.success) {
          setIsVideoEnabled(true);
          toast.success("Video tracking enabled!");
        } else {
          toast.error("Failed to enable video tracking: " + result.error);
        }
      } catch (error) {
        toast.error("Failed to enable video tracking");
        console.error(error);
      }
    } else {
      mediaPipeService.stop();
      setIsVideoEnabled(false);
      if (metricsIntervalRef.current) {
        clearInterval(metricsIntervalRef.current);
      }
      toast.success("Video tracking disabled");
    }
  };

  // Setup Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Speech Recognition is not supported in this browser. Use Chrome, Edge, or Safari.");
      return;
    }

    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = false;
    recognitionInstance.interimResults = false;
    
    // 5. Updated language setting for Indian English
    recognitionInstance.lang = "en-IN";
    recognitionInstance.maxAlternatives = 1;

    recognitionInstance.onstart = () => {
      setIsRecording(true);
      console.log("Speech recognition started...");
    };

    recognitionInstance.onend = () => {
      setIsRecording(false);
      console.log("Speech recognition ended.");
    };

    recognitionInstance.onerror = (event) => {
      console.error("Speech Recognition Error:", event.error);
      const errorMessages = {
        "no-speech": "No speech detected. Please try again.",
        "audio-capture": "Microphone not found. Please check your audio device.",
        "network": "Network error. Please check your connection.",
        "network-timeout": "Network timeout. Please try again.",
        "not-allowed": "Microphone permission denied. Please allow microphone access in browser settings.",
        "bad-grammar": "Speech recognition grammar error.",
        "service-not-allowed": "Speech recognition service is not allowed.",
      };
      const errorMessage = errorMessages[event.error] || `Speech recognition error: ${event.error}`;
      toast.error(errorMessage);
      setIsRecording(false);
    };

    recognitionInstance.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
      toast.success("Speech captured successfully!");
    };

    setRecognition(recognitionInstance);

    return () => {
      recognitionInstance.abort();
    };
  }, []);

  // Cleanup MediaPipe and Speech Synthesis on unmount
  useEffect(() => {
    const metricsInterval = metricsIntervalRef.current;
    return () => {
      if (isVideoEnabled) {
        mediaPipeService.stop();
      }
      secondPersonSinceRef.current = null;
      noFaceSinceRef.current = null;
      noEyeContactSinceRef.current = null;
      if (metricsInterval) {
        clearInterval(metricsInterval);
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isVideoEnabled]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 py-8 px-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Left Sidebar - Video Tracking */}
      {step === "interview" && (
        <div className="fixed left-0 top-0 h-full w-80 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 shadow-2xl z-40 overflow-y-auto border-r border-purple-500/30 backdrop-blur-xl">
          <div className="p-5">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-purple-500/30">
              <h3 className="text-sm font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent flex items-center">
                <span className="mr-2 text-2xl">📹</span>
                Live Analysis
              </h3>
              <button
                onClick={toggleVideo}
                className={`px-3 py-2 rounded-xl font-semibold text-xs transition-all transform hover:scale-105 flex items-center space-x-1.5 shadow-lg ${
                  isVideoEnabled
                    ? "bg-gradient-to-r from-red-500 to-pink-500 text-white hover:shadow-red-500/50"
                    : "bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:shadow-green-500/50"
                }`}
              >
                {isVideoEnabled ? (
                  <FaVideoSlash className="text-xs animate-pulse" />
                ) : (
                  <FaVideo className="text-xs" />
                )}
                <span>{isVideoEnabled ? "Stop" : "Start"}</span>
              </button>
            </div>

            <div className="mb-5 relative rounded-2xl overflow-hidden border-2 border-purple-500/50 shadow-2xl shadow-purple-500/20">
              <video ref={videoRef} className="hidden" autoPlay playsInline />
              <canvas
                ref={canvasRef}
                width="640"
                height="480"
                className={`w-full ${isVideoEnabled ? "block" : "hidden"}`}
                style={{ filter: "brightness(1.1) contrast(1.05)" }}
              />
              {!isVideoEnabled && (
                <div className="w-full h-48 flex items-center justify-center bg-gradient-to-br from-gray-800 via-gray-900 to-black relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10"></div>
                  <div className="text-center relative z-10">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center backdrop-blur-sm border border-purple-500/30">
                      <FaVideo className="text-3xl text-purple-400/60" />
                    </div>
                    <p className="text-sm font-semibold text-purple-300">
                      Camera Off
                    </p>
                    <p className="text-xs mt-1 px-2 text-gray-400">
                      Enable live tracking
                    </p>
                  </div>
                </div>
              )}
            </div>

            {isVideoEnabled && (
              <div className="space-y-3">
                <div className="bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 rounded-2xl p-4 mb-4 shadow-2xl shadow-purple-500/50 border border-purple-400/30 transform hover:scale-105 transition-all relative overflow-hidden">
                  <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                  <div className="flex justify-between items-center relative z-10">
                    <span className="text-sm font-bold text-white/90">
                      🎯 Overall Score
                    </span>
                    <span
                      className={`text-3xl font-black ${
                        liveMetrics.overallScore >= 80
                          ? "text-green-300 drop-shadow-lg"
                          : liveMetrics.overallScore >= 60
                          ? "text-yellow-300 drop-shadow-lg"
                          : "text-red-300 drop-shadow-lg"
                      }`}
                    >
                      {liveMetrics.overallScore}%
                    </span>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-500/20 via-indigo-500/20 to-purple-500/20 p-3 rounded-xl border border-blue-400/40 backdrop-blur-sm hover:scale-105 transition-all">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-blue-300">
                      👁️ Engagement
                    </span>
                    <span className="text-sm font-black text-blue-200">
                      {liveMetrics.engagement}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-700/50 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-400 to-cyan-400 h-2.5 rounded-full transition-all duration-500 shadow-lg shadow-blue-500/50"
                      style={{ width: `${liveMetrics.engagement}%` }}
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-500/20 via-pink-500/20 to-fuchsia-500/20 p-3 rounded-xl border border-purple-400/40 backdrop-blur-sm hover:scale-105 transition-all">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-purple-300">
                      💪 Confidence
                    </span>
                    <span className="text-sm font-black text-purple-200">
                      {liveMetrics.confidence}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-700/50 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-purple-400 to-pink-400 h-2.5 rounded-full transition-all duration-500 shadow-lg shadow-purple-500/50"
                      style={{ width: `${liveMetrics.confidence}%` }}
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-500/20 via-emerald-500/20 to-teal-500/20 p-3 rounded-xl border border-green-400/40 backdrop-blur-sm hover:scale-105 transition-all">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-green-300">
                      👀 Eye Contact
                    </span>
                    <span className="text-sm font-black text-green-200">
                      {liveMetrics.eyeContact}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-700/50 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-green-400 to-emerald-400 h-2.5 rounded-full transition-all duration-500 shadow-lg shadow-green-500/50"
                      style={{ width: `${liveMetrics.eyeContact}%` }}
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-500/20 via-amber-500/20 to-yellow-500/20 p-3 rounded-xl border border-orange-400/40 backdrop-blur-sm hover:scale-105 transition-all">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-orange-300">
                      🧍 Posture
                    </span>
                    <span className="text-sm font-black text-orange-200">
                      {liveMetrics.posture}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-700/50 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-orange-400 to-yellow-400 h-2.5 rounded-full transition-all duration-500 shadow-lg shadow-orange-500/50"
                      style={{ width: `${liveMetrics.posture}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div
        className={`max-w-4xl mx-auto transition-all duration-500 relative z-10 ${
          step === "interview" ? "ml-80" : ""
        }`}
      >
        {/* Header */}
        <div className="text-center mb-10 transform hover:scale-105 transition-all">
          <h1 className="text-6xl font-black mb-3 bg-gradient-to-r from-purple-400 via-pink-400 to-yellow-400 bg-clip-text text-transparent drop-shadow-2xl animate-pulse">
            IntelliHire-AI
          </h1>
          <p className="text-xl text-purple-200 font-medium">
            Complete your interview with our AI-powered system ✨
          </p>
        </div>

        {/* Form Details Step */}
        {step === "details" && (
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border-2 border-purple-300/50 max-w-xl mx-auto">
            <h2 className="text-3xl font-black text-gray-800 mb-6 text-center">
              Enter Interview Details
            </h2>
            <form onSubmit={startInterview} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-400 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="john@example.com"
                  className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-400 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Target Job Role
                </label>
                <input
                  type="text"
                  name="jobRole"
                  value={formData.jobRole}
                  onChange={handleInputChange}
                  placeholder="Software Engineer"
                  className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-400 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Difficulty
                </label>
                <select
                  name="difficulty"
                  value={formData.difficulty}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-400 text-gray-900"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isStarting}
                className="w-full py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 text-white font-bold text-lg rounded-xl hover:shadow-xl transition-all"
              >
                🚀 Start Interview
              </button>
            </form>
          </div>
        )}

        {/* Interview Step */}
        {step === "interview" && (
          <div className="bg-gradient-to-br from-white/95 to-purple-50/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 fade-in border-2 border-purple-300/50">
            <div className="mb-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-4xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    Question {questionNumber} of {totalQuestions}
                  </h2>
                  <p className="text-sm text-gray-600 mt-2">
                    {questionsRemaining > 0 && `${questionsRemaining} question${questionsRemaining !== 1 ? 's' : ''} remaining`}
                  </p>
                </div>
                <span className="px-5 py-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-full text-sm font-bold shadow-lg animate-pulse">
                  🔴 Live
                </span>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div 
                  className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Score Display */}
            {showScore && lastScore && (
              <div className="mb-8 p-8 bg-gradient-to-br from-green-400 via-emerald-400 to-teal-400 border-4 border-white rounded-3xl shadow-2xl transform scale-105 animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-2xl font-black text-white mb-4 drop-shadow-lg">
                      🎯 Your Score (0 to 100)
                    </h3>
                    <div className="flex items-center space-x-6">
                      <div className="text-7xl font-black text-white drop-shadow-2xl">
                        {lastScore.score}
                        <span className="text-3xl">/100</span>
                      </div>
                      <div className="text-base text-white/90 font-bold space-y-1">
                        <p className="flex items-center">
                          <span className="mr-2">✅</span>
                          Claim accuracy:{" "}
                          <span className="ml-2 text-xl">
                            {lastScore.technicalAccuracy ?? 0}%
                          </span>
                        </p>
                        <p className="flex items-center">
                          <span className="mr-2">💪</span>
                          Coverage:{" "}
                          <span className="ml-2 text-xl">
                            {lastScore.coverage ?? 0}%
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-8xl animate-bounce">
                    {lastScore.score >= 80
                      ? "🎉"
                      : lastScore.score >= 60
                      ? "👍"
                      : "📚"}
                  </div>
                </div>
                {lastScore.feedback && (
                  <div className="mt-6 pt-6 border-t-2 border-white/50">
                    <p className="whitespace-pre-line text-base text-white/95 font-semibold">
                      <strong className="text-xl">💡 Feedback:</strong>{" "}
                      {lastScore.feedback}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Browser Speech Synthesis (TTS) Button */}
            <div className="mb-8 p-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl shadow-xl border-2 border-indigo-300">
              <button
                onClick={() => speakText(currentQuestion)}
                disabled={isPlayingAudio}
                className="w-full px-6 py-4 bg-white text-indigo-600 rounded-xl hover:bg-indigo-50 disabled:opacity-50 transition-all font-bold text-lg shadow-lg transform hover:scale-105 active:scale-95 flex items-center justify-center space-x-3"
              >
                <FaVolumeUp className="text-xl" />
                <span>
                  {isPlayingAudio
                    ? "🔊 Speaking Question..."
                    : "🔊 Read Question Aloud"}
                </span>
              </button>
            </div>

            {/* Question Text */}
            <div className="p-8 bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 rounded-2xl mb-8 border-2 border-purple-300 shadow-xl">
              <div className="flex items-start space-x-4">
                <div className="text-4xl">❓</div>
                <p className="text-xl text-gray-800 font-semibold leading-relaxed">
                  {currentQuestion}
                </p>
              </div>
            </div>

            {/* Answer Input */}
            <div className="space-y-6">
              <div className="relative">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="✍️ Type your answer here or use voice recording..."
                  className="w-full px-6 py-5 border-4 border-purple-300 rounded-2xl focus:ring-4 focus:ring-purple-400 focus:border-purple-500 transition-all bg-white/90 backdrop-blur-sm text-gray-900 font-medium h-40 shadow-xl resize-none"
                  disabled={isRecording || isSubmitting || !!pendingQuestion}
                />
                {answer && (
                  <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                    {answer.length} chars
                  </div>
                )}
              </div>

              {pendingQuestion ? (
                <div className="flex items-center justify-between gap-4">
                  <span role="status" className="font-semibold text-green-800">Answer saved</span>
                  <button type="button" onClick={continueInterview}
                    className="rounded-2xl bg-purple-700 px-6 py-4 font-bold text-white hover:bg-purple-800">
                    Next Question
                  </button>
                </div>
              ) : (
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={submitAnswer}
                  disabled={isRecording || isSubmitting || !answer.trim()}
                  className="py-5 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white font-black text-lg rounded-2xl hover:shadow-2xl hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-3 transform hover:scale-105 active:scale-95"
                >
                  <FaPaperPlane className="text-xl" />
                  <span>
                    {isSubmitting ? "⏳ Submitting..." : "📤 Submit Answer"}
                  </span>
                </button>

                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isSubmitting}
                  className={`py-5 font-black text-lg rounded-2xl transition-all flex items-center justify-center space-x-3 transform hover:scale-105 active:scale-95 ${
                    isRecording
                      ? "bg-gradient-to-r from-red-500 to-pink-600 text-white hover:shadow-2xl hover:shadow-red-500/50 animate-pulse"
                      : "bg-gradient-to-r from-gray-700 to-gray-900 text-white hover:shadow-2xl hover:shadow-gray-500/50"
                  }`}
                >
                  {isRecording ? (
                    <FaStop className="text-xl animate-pulse" />
                  ) : (
                    <FaMicrophone className="text-xl" />
                  )}
                  <span>{isRecording ? "⏹️ Stop" : "🎤 Record"}</span>
                </button>
              </div>
              )}
            </div>
          </div>
        )}

        {/* Completed Step */}
        {step === "completed" && finalReport && (
          <div className="bg-gradient-to-br from-white/95 to-purple-50/95 backdrop-blur-xl rounded-3xl shadow-2xl p-12 text-center fade-in border-2 border-purple-300/50 transform hover:scale-105 transition-all">
            <div className="text-8xl mb-6 animate-bounce">🎉</div>
            <h2 className="text-5xl font-black bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 bg-clip-text text-transparent mb-6">
              Interview Completed!
            </h2>
            <p className="text-5xl font-black text-purple-800">{finalReport.percentage}%</p>
            <p className="my-5 text-lg text-gray-700">
              {finalReport.earned} / {finalReport.possible} marks across {finalReport.questions.length} questions
            </p>
            <button type="button" onClick={() => savePdf(finalReport)}
              className="mx-3 mb-4 rounded-2xl bg-teal-700 px-8 py-5 text-xl font-bold text-white hover:bg-teal-800">
              Download PDF
            </button>
            <button
              onClick={viewReport}
              className="px-12 py-5 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 text-white font-black text-xl rounded-2xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all transform hover:scale-110 active:scale-95"
            >
              📊 View Detailed Report
            </button>
          </div>
        )}
      </div>

      {step === "interview" && proctoringWarning && (
        <div className="fixed top-5 left-1/2 z-50 w-[min(90vw,34rem)] -translate-x-1/2 rounded-2xl border-2 border-red-300 bg-red-600 px-5 py-4 text-center text-white shadow-2xl">
          <p className="font-black">{proctoringWarning.reason || "Proctoring warning"}</p>
          <p className="mt-1 text-sm font-semibold">
            {proctoringWarning.reason?.includes("Tab switch")
              ? "Please return to the interview tab. A third tab switch terminates the session."
              : `Please remain visible and look at the camera. Session will terminate in ${proctoringWarning.secondsRemaining}s.`}
          </p>
        </div>
      )}

      {step === "terminated" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/95 px-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-10 text-center shadow-2xl">
            <h2 className="text-3xl font-black text-red-600">Interview Terminated</h2>
            <p className="mt-4 text-gray-700">
              {terminationReason || "The proctoring requirements were not met."}
            </p>
            <button
              onClick={() => navigate("/")}
              className="mt-8 rounded-xl bg-gray-900 px-6 py-3 font-bold text-white hover:bg-gray-700"
            >
              Return Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateInterview;