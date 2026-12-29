import { FaceMesh } from "@mediapipe/face_mesh";
import { Pose } from "@mediapipe/pose";
import { Camera } from "@mediapipe/camera_utils";
import { drawConnectors, drawLandmarks } from "@mediapipe/drawing_utils";
import { FACEMESH_TESSELATION, POSE_CONNECTIONS } from "@mediapipe/pose";

class MediaPipeService {
  constructor() {
    this.faceMesh = null;
    this.pose = null;
    this.camera = null;
    this.videoElement = null;
    this.canvasElement = null;
    this.isInitialized = false;

    // Metrics
    this.engagementScore = 100;
    this.confidenceScore = 100;
    this.eyeContactScore = 100;
    this.postureScore = 100;

    // Data tracking
    this.metricsHistory = [];
    this.emotionData = [];
    this.lastFaceDetectionTime = Date.now();
    this.isLookingAway = false;
    this.isSlouching = false;
    this.isFaceDetected = false;

    // Callbacks
    this.onMetricsUpdate = null;
    this.onMultipleFacesDetected = null;
  }

  async initialize(videoElement, canvasElement, onMetricsCallback, onMultipleFacesCallback) {
    try {
      this.videoElement = videoElement;
      this.canvasElement = canvasElement;
      this.onMetricsUpdate = onMetricsCallback;
      this.onMultipleFacesDetected = onMultipleFacesCallback;

      // Initialize FaceMesh for facial analysis
      this.faceMesh = new FaceMesh({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
        },
      });

      this.faceMesh.setOptions({
        maxNumFaces: 2,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      this.faceMesh.onResults(this.onFaceMeshResults.bind(this));

      // Initialize Pose for body language analysis
      this.pose = new Pose({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
        },
      });

      this.pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      this.pose.onResults(this.onPoseResults.bind(this));

      // Initialize Camera
      this.camera = new Camera(this.videoElement, {
        onFrame: async () => {
          if (this.faceMesh && this.pose) {
            await this.faceMesh.send({ image: this.videoElement });
            await this.pose.send({ image: this.videoElement });
          }
        },
        width: 640,
        height: 480,
      });

      await this.camera.start();
      this.isInitialized = true;
      console.log("✅ MediaPipe initialized successfully");

      return { success: true };
    } catch (error) {
      console.error("❌ MediaPipe initialization failed:", error);
      return { success: false, error: error.message };
    }
  }

  onFaceMeshResults(results) {
    const canvasCtx = this.canvasElement.getContext("2d");

    canvasCtx.save();
    canvasCtx.clearRect(
      0,
      0,
      this.canvasElement.width,
      this.canvasElement.height
    );
    canvasCtx.drawImage(
      results.image,
      0,
      0,
      this.canvasElement.width,
      this.canvasElement.height
    );

    const faceCount = results.multiFaceLandmarks?.length || 0;
    if (this.onMultipleFacesDetected) {
      this.onMultipleFacesDetected(faceCount);
    }

    if (faceCount > 0) {
      this.isFaceDetected = true;
      const landmarks = results.multiFaceLandmarks[0];

      // Draw the primary candidate's face mesh (subtle).
      drawConnectors(canvasCtx, landmarks, FACEMESH_TESSELATION, {
        color: "#C0C0C070",
        lineWidth: 1,
      });

      // Calculate face metrics
      this.analyzeFaceEngagement(landmarks);
      this.lastFaceDetectionTime = Date.now();
    } else {
      // No face detected
      this.isFaceDetected = false;
      this.handleNoFaceDetection();
    }

    canvasCtx.restore();
  }

  onPoseResults(results) {
    const canvasCtx = this.canvasElement.getContext("2d");

    if (results.poseLandmarks) {
      // Draw pose connections
      drawConnectors(canvasCtx, results.poseLandmarks, POSE_CONNECTIONS, {
        color: "#00FF00",
        lineWidth: 2,
      });

      drawLandmarks(canvasCtx, results.poseLandmarks, {
        color: "#FF0000",
        lineWidth: 1,
        radius: 2,
      });

      // Analyze posture
      this.analyzePosture(results.poseLandmarks);
    }

    // Update metrics
    this.updateMetrics();
  }

  analyzeFaceEngagement(landmarks) {
    // Analyze eye gaze direction
    const noseTip = landmarks[1];

    // Calculate if facing camera (nose should be centered)
    const horizontalOffset = Math.abs(noseTip.x - 0.5);
    const isFacingCamera = horizontalOffset < 0.15;

    this.isLookingAway = !isFacingCamera;

    if (isFacingCamera) {
      this.eyeContactScore = Math.min(100, this.eyeContactScore + 0.5);
      this.engagementScore = Math.min(100, this.engagementScore + 0.3);
    } else {
      this.eyeContactScore = Math.max(0, this.eyeContactScore - 1);
      this.engagementScore = Math.max(0, this.engagementScore - 0.5);
    }

    // Analyze mouth for speaking detection
    const upperLip = landmarks[13];
    const lowerLip = landmarks[14];
    const mouthOpen = Math.abs(upperLip.y - lowerLip.y);

    const isSpeaking = mouthOpen > 0.02;

    if (isSpeaking) {
      this.confidenceScore = Math.min(100, this.confidenceScore + 0.2);
    }

    // Detect head tilt (nervousness indicator)
    const leftEar = landmarks[234];
    const rightEar = landmarks[454];
    const headTilt = Math.abs(leftEar.y - rightEar.y);

    if (headTilt > 0.05) {
      this.confidenceScore = Math.max(0, this.confidenceScore - 0.1);
    }
  }

  analyzePosture(poseLandmarks) {
    // Check shoulder alignment
    const leftShoulder = poseLandmarks[11];
    const rightShoulder = poseLandmarks[12];
    const nose = poseLandmarks[0];

    // Calculate slouching (shoulders should be aligned and not too low)
    const shoulderAlignment = Math.abs(leftShoulder.y - rightShoulder.y);
    const avgShoulderY = (leftShoulder.y + rightShoulder.y) / 2;
    const shoulderToNoseDistance = avgShoulderY - nose.y;

    // Good posture: shoulders aligned and appropriate distance from nose
    const isGoodPosture =
      shoulderAlignment < 0.1 &&
      shoulderToNoseDistance > 0.15 &&
      shoulderToNoseDistance < 0.35;

    this.isSlouching = !isGoodPosture;

    if (isGoodPosture) {
      this.postureScore = Math.min(100, this.postureScore + 0.3);
      this.confidenceScore = Math.min(100, this.confidenceScore + 0.1);
    } else {
      this.postureScore = Math.max(0, this.postureScore - 0.5);
      this.confidenceScore = Math.max(0, this.confidenceScore - 0.2);
    }
  }

  handleNoFaceDetection() {
    const timeSinceLastDetection = Date.now() - this.lastFaceDetectionTime;

    // If face not detected for more than 2 seconds, penalize
    if (timeSinceLastDetection > 2000) {
      this.engagementScore = Math.max(0, this.engagementScore - 2);
      this.eyeContactScore = Math.max(0, this.eyeContactScore - 2);
    }
  }

  updateMetrics() {
    const currentMetrics = {
      timestamp: Date.now(),
      engagement: Math.round(this.engagementScore),
      confidence: Math.round(this.confidenceScore),
      eyeContact: Math.round(this.eyeContactScore),
      posture: Math.round(this.postureScore),
      isLookingAway: this.isLookingAway,
      isFaceDetected: this.isFaceDetected,
      isSlouching: this.isSlouching,
    };

    this.metricsHistory.push(currentMetrics);

    // Keep only last 5 minutes of data (300 seconds at ~30fps = 9000 frames)
    if (this.metricsHistory.length > 9000) {
      this.metricsHistory = this.metricsHistory.slice(-9000);
    }

    // Call update callback
    if (this.onMetricsUpdate) {
      this.onMetricsUpdate(currentMetrics);
    }
  }

  getCurrentMetrics() {
    return {
      engagement: Math.round(this.engagementScore),
      confidence: Math.round(this.confidenceScore),
      eyeContact: Math.round(this.eyeContactScore),
      posture: Math.round(this.postureScore),
      isFaceDetected: this.isFaceDetected,
      isLookingAway: this.isLookingAway,
      overallScore: Math.round(
        (this.engagementScore +
          this.confidenceScore +
          this.eyeContactScore +
          this.postureScore) /
          4
      ),
    };
  }

  getDetailedAnalytics() {
    if (this.metricsHistory.length === 0) {
      return null;
    }

    const totalFrames = this.metricsHistory.length;
    const lookingAwayCount = this.metricsHistory.filter(
      (m) => m.isLookingAway
    ).length;
    const slouchingCount = this.metricsHistory.filter(
      (m) => m.isSlouching
    ).length;

    const avgEngagement =
      this.metricsHistory.reduce((sum, m) => sum + m.engagement, 0) /
      totalFrames;
    const avgConfidence =
      this.metricsHistory.reduce((sum, m) => sum + m.confidence, 0) /
      totalFrames;
    const avgEyeContact =
      this.metricsHistory.reduce((sum, m) => sum + m.eyeContact, 0) /
      totalFrames;
    const avgPosture =
      this.metricsHistory.reduce((sum, m) => sum + m.posture, 0) / totalFrames;

    return {
      averageEngagement: Math.round(avgEngagement),
      averageConfidence: Math.round(avgConfidence),
      averageEyeContact: Math.round(avgEyeContact),
      averagePosture: Math.round(avgPosture),
      overallScore: Math.round(
        (avgEngagement + avgConfidence + avgEyeContact + avgPosture) / 4
      ),
      eyeContactPercent: Math.round(
        ((totalFrames - lookingAwayCount) / totalFrames) * 100
      ),
      goodPosturePercent: Math.round(
        ((totalFrames - slouchingCount) / totalFrames) * 100
      ),
      totalFramesAnalyzed: totalFrames,
      analysisTime: Math.round(
        (this.metricsHistory[totalFrames - 1].timestamp -
          this.metricsHistory[0].timestamp) /
          1000
      ),
    };
  }

  reset() {
    this.engagementScore = 100;
    this.confidenceScore = 100;
    this.eyeContactScore = 100;
    this.postureScore = 100;
    this.metricsHistory = [];
    this.emotionData = [];
  }

  stop() {
    if (this.camera) {
      this.camera.stop();
    }
    this.isInitialized = false;
    this.onMultipleFacesDetected = null;
    console.log("MediaPipe stopped");
  }
}

const mediaPipeService = new MediaPipeService();
export default mediaPipeService;
