import React, { act } from "react";
import { createRoot } from "react-dom/client";
import CandidateLogin from "./CandidateLogin";
import { useCandidateAuth } from "../context/CandidateAuthContext";

jest.mock("../context/CandidateAuthContext", () => ({ useCandidateAuth: jest.fn() }));
jest.mock("react-router-dom", () => ({ useNavigate: jest.fn() }));
jest.mock("react-hot-toast", () => ({ error: jest.fn(), success: jest.fn() }));

test("registration retains a failed draft and offers sign-in only for an existing email", async () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const register = jest.fn().mockResolvedValueOnce({ success: false, status: 503 })
    .mockResolvedValueOnce({ success: false, status: 409 });
  useCandidateAuth.mockReturnValue({ register });
  const el = document.createElement("div");
  const root = createRoot(el);
  const input = name => el.querySelector('input[name="' + name + '"]');
  const submit = () => el.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  try {
    await act(async () => root.render(<CandidateLogin />));
    await act(async () => Array.from(el.querySelectorAll("button")).find(b => b.textContent === "Register Now").click());
    for (const [key, value] of Object.entries({name:"Candidate",email:"user@example.test",password:"sample-entry"})) {
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input(key), value);
        input(key).dispatchEvent(new Event("input", { bubbles: true }));
      });
    }
    await act(async () => el.querySelector('input[type="checkbox"]').click());
    await act(async () => { submit(); });
    expect(input("password").value).toBe("sample-entry");
    expect(el.textContent).toContain("Create Account");
    await act(async () => { submit(); });
    expect(el.textContent).toContain("already registered");
    expect(el.querySelector('button[type="submit"]').textContent).toBe("Sign In");
    expect(input("email").value).toBe("user@example.test");
    expect(input("password").value).toBe("");
  } finally {
    act(() => root.unmount());
    delete global.IS_REACT_ACT_ENVIRONMENT;
  }
});
