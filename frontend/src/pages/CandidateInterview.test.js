import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { downloadReport } from "../services/interviewReport";
import CandidateInterview from "./CandidateInterview";
import { interviewAPI } from "../services/api";

jest.mock("../services/api", () => ({
  interviewAPI: { getSession: jest.fn(), submitAnswer: jest.fn() },
}));
jest.mock("react-router-dom", () => ({
  useNavigate: jest.fn(),
  useLocation: () => ({ search: "?session=test" }),
}));
jest.mock("../services/mediapipe.service", () => ({}));
jest.mock("../services/interviewReport", () => ({
  ...jest.requireActual("../services/interviewReport"),
  downloadReport: jest.fn(),
}));
jest.mock("jspdf", () => ({}));
jest.mock("react-hot-toast", () => ({ error: jest.fn(), success: jest.fn() }));

test("keeps the answer on failure and waits for Next Question before speaking", async () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.speechSynthesis = { cancel: jest.fn(), speak: jest.fn() };
  window.SpeechSynthesisUtterance = jest.fn();
  interviewAPI.getSession.mockResolvedValue({ data: { data: {
    interviewId: "test", question: "First prompt?", questionNumber: 1, totalQuestions: 2,
  } } });
  interviewAPI.submitAnswer.mockRejectedValueOnce(new Error("Save failed"))
    .mockResolvedValueOnce({ data: { success: true, data: {
      questionNumber: 1, evaluation: { score: 80 }, hasMoreQuestions: true,
      nextQuestion: { questionNumber: 2, question: "Second prompt?" }, questionsRemaining: 0,
    } } });
  const container = document.createElement("div");
  const root = createRoot(container);
  const button = label => Array.from(container.querySelectorAll("button"))
    .find(element => element.textContent.includes(label));
  try {
    await act(async () => root.render(<CandidateInterview />));
    const input = container.querySelector("textarea");
    expect(button("Submit Answer").disabled).toBe(true);
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(input, "My answer");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(interviewAPI.submitAnswer).not.toHaveBeenCalled();
    await act(async () => button("Submit Answer").click());
    expect(input.value).toBe("My answer");
    expect(button("Next Question")).toBeUndefined();
    await act(async () => button("Submit Answer").click());
    expect(container.textContent).toContain("First prompt?");
    expect(window.speechSynthesis.speak).toHaveBeenCalledTimes(1);
    expect(input.disabled).toBe(true);
    await act(async () => button("Next Question").click());
    expect(container.textContent).toContain("Second prompt?");
    expect(window.SpeechSynthesisUtterance).toHaveBeenLastCalledWith("Second prompt?");
    expect(input.value).toBe("");
    expect(downloadReport).not.toHaveBeenCalled();
    interviewAPI.submitAnswer.mockResolvedValueOnce({ data: { success: true, data: {
      questionNumber: 2, interviewCompleted: true, evaluation: { score: 57, feedback: "Final review" },
    } } });
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(input, "Final answer");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await act(async () => button("Submit Answer").click());
    expect(container.textContent).toContain("68.5%");
    expect(downloadReport).toHaveBeenCalledTimes(1);
    expect(downloadReport.mock.calls[0][0]).toMatchObject({
      earned: 137, possible: 200,
      questions: [{ score: 80, answer: "My answer" }, { score: 57, answer: "Final answer", feedback: "Final review" }],
    });
    await act(async () => button("Download PDF").click());
    expect(downloadReport).toHaveBeenCalledTimes(2);
  } finally {
    act(() => root.unmount());
    delete window.speechSynthesis;
    delete window.SpeechSynthesisUtterance;
    delete global.IS_REACT_ACT_ENVIRONMENT;
  }
});

test("resuming on the last question includes earlier answers in the downloaded report", async () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const rootContainer = document.createElement("div"); const root = createRoot(rootContainer);
  const previous = { questionNumber: 1, question: "Earlier question", answer: "Earlier answer", score: 33 };
  interviewAPI.getSession.mockResolvedValueOnce({ data: { data: {
    interviewId: "test", candidateName: "Candidate", question: "Last question", questionNumber: 2,
    totalQuestions: 2, previousAnswers: [previous],
  } } });
  interviewAPI.submitAnswer.mockResolvedValueOnce({ data: { success: true, data: {
    questionNumber: 2, interviewCompleted: true, evaluation: { score: 97, feedback: "Good" },
  } } });
  try {
    await act(async () => root.render(<CandidateInterview />));
    const input = rootContainer.querySelector("textarea");
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(input, "New answer");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const submit = Array.from(rootContainer.querySelectorAll("button")).find(b => b.textContent.includes("Submit Answer"));
    await act(async () => submit.click());
    expect(downloadReport).toHaveBeenLastCalledWith(expect.objectContaining({
      candidateName: "Candidate", percentage: 65, earned: 130, possible: 200,
      questions: [previous, expect.objectContaining({ answer: "New answer", score: 97 })],
    }));
  } finally {
    act(() => root.unmount());
    delete global.IS_REACT_ACT_ENVIRONMENT;
  }
});
