import React, { useState } from "react";
import {
  FaBriefcase,
  FaCheckCircle,
  FaEnvelope,
  FaFileUpload,
  FaGraduationCap,
  FaPhone,
  FaSearch,
  FaStar,
} from "react-icons/fa";
import toast from "react-hot-toast";
import CandidateLayout from "../../components/CandidateLayout";
import api from "../../services/api";

const CandidateProfile = () => {
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleResumeChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowedTypes.includes(file.type) && !/\.(pdf|doc|docx)$/i.test(file.name)) {
      toast.error("Please choose a PDF, DOC, or DOCX resume");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Resume file must be less than 5MB");
      return;
    }

    setResumeFile(file);
    setResults(null);
  };

  const parseResume = async () => {
    if (!resumeFile) {
      toast.error("Choose a resume before parsing");
      return;
    }

    const payload = new FormData();
    payload.append("resume", resumeFile);

    try {
      setLoading(true);
      const response = await api.post("/candidate/resume", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (!response.data.success) throw new Error(response.data.message || "Resume parsing failed");
      setResults(response.data.data);
      toast.success("Resume parsed. Job matches are ready.");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Resume parsing failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <CandidateLayout>
      <div className="mx-auto max-w-6xl space-y-7">
        <section className="rounded-3xl bg-gradient-to-r from-orange-500 to-amber-400 p-8 text-white shadow-xl shadow-orange-100">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-100">Candidate workspace</p>
          <h1 className="mt-3 text-3xl font-black md:text-4xl">CV Parsing</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-orange-50 md:text-base">
            Upload your resume and let the system identify your skills and the job openings that fit them best.
          </p>
        </section>

        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm md:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-xl text-orange-500">
              <FaFileUpload />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800">Upload your resume</h2>
              <p className="mt-1 text-sm text-slate-500">PDF, DOC, or DOCX up to 5MB</p>
            </div>
          </div>

          <label className="mt-7 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orange-200 bg-orange-50/40 px-6 text-center transition hover:border-orange-400 hover:bg-orange-50">
            <FaFileUpload className="text-3xl text-orange-400" />
            <span className="mt-3 font-bold text-slate-700">
              {resumeFile ? resumeFile.name : "Choose a resume to analyze"}
            </span>
            <span className="mt-1 text-xs text-slate-500">Your skills will be matched to available job openings</span>
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeChange} className="hidden" />
          </label>

          <button
            onClick={parseResume}
            disabled={!resumeFile || loading}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-black text-white shadow-lg shadow-orange-100 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaSearch />
            {loading ? "Analyzing resume..." : "Analyze Resume"}
          </button>
        </section>

        {results && (
          <>
            <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-slate-800">Resume insights</h2>
                  <p className="mt-1 text-sm text-slate-500">{results.filename || resumeFile?.name}</p>
                </div>
                <FaCheckCircle className="text-2xl text-emerald-500" />
              </div>
              <div className="mt-6 grid gap-4 border-b border-slate-100 pb-6 md:grid-cols-2">
                <ExtractedField label="Name" value={results.profile?.name} />
                <ExtractedField label="Email" value={results.profile?.email} icon={FaEnvelope} />
                <ExtractedField label="Phone" value={results.profile?.phone} icon={FaPhone} />
              </div>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <ExtractedText label="Professional summary" value={results.profile?.summary} />
                <ExtractedText label="Experience" value={results.profile?.experience} icon={FaBriefcase} />
                <ExtractedText label="Education" value={results.profile?.education} icon={FaGraduationCap} />
                <ExtractedText label="Certifications" value={results.profile?.certifications} icon={FaCheckCircle} />
              </div>
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">Extracted skills</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {results.profile?.skills?.length ? results.profile.skills.map((skill) => (
                  <span key={skill} className="rounded-full bg-orange-100 px-3 py-1.5 text-sm font-bold capitalize text-orange-700">
                    {skill}
                  </span>
                )) : <p className="text-sm text-slate-500">No supported skills were detected. Try a text-based PDF or DOCX resume.</p>}
              </div>
              </div>
            </section>

            <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <FaBriefcase className="text-xl text-orange-500" />
                <div>
                  <h2 className="text-xl font-black text-slate-800">Job openings matched to your resume</h2>
                  <p className="mt-1 text-sm text-slate-500">Ranked by overlap with your extracted skills</p>
                </div>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {(results.jobs || []).map((job) => (
                  <article key={job.id} className="rounded-2xl border border-slate-200 p-5 transition hover:border-orange-300 hover:shadow-md">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-black text-slate-800">{job.title}</h3>
                        <p className="mt-1 text-sm text-slate-500">{job.company}</p>
                      </div>
                      <div className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-sm font-black text-emerald-600">
                        <FaStar className="text-xs" /> {job.matchScore}%
                      </div>
                    </div>
                    <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-400">Matched skills</p>
                    <p className="mt-2 text-sm text-slate-600">
                      {job.matchedSkills?.length ? job.matchedSkills.join(", ") : "No direct skill match yet"}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </CandidateLayout>
  );
};

const ExtractedField = ({ label, value, icon: Icon }) => (
  <div>
    <p className="text-xs font-black uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-1 flex items-center gap-2 font-bold text-slate-700">
      {Icon && <Icon className="text-sm text-orange-400" />}
      {value || "Not detected"}
    </p>
  </div>
);

const ExtractedText = ({ label, value, icon: Icon }) => (
  <div>
    <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-slate-400">
      {Icon && <Icon className="text-orange-400" />}
      {label}
    </p>
    <p className="mt-2 text-sm leading-6 text-slate-600">{value || "Not detected"}</p>
  </div>
);

export default CandidateProfile;
