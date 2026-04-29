import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiDownload, FiPlus, FiTrash2, FiEdit3, FiAward, FiStar, FiCheck, FiZap, FiX, FiUploadCloud, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { useSelector } from 'react-redux';

// Common tech skills for autocomplete
const PREDEFINED_SKILLS = [
  "React", "React Native", "Node.js", "Express.js", "MongoDB", "PostgreSQL",
  "MySQL", "Java", "Spring Boot", "Python", "Django", "Flask", "C++", "C#",
  "TypeScript", "JavaScript", "HTML5", "CSS3", "TailwindCSS", "Bootstrap",
  "Git", "Docker", "Kubernetes", "AWS", "Azure", "GraphQL", "REST APIs",
  "Next.js", "Vue.js", "Angular", "Firebase", "Redis", "Figma"
];

export default function ResumeBuilder() {
  const { user } = useSelector((state) => state.auth);
  
  const defaultData = {
    personal: { name: user?.name || '', email: user?.email || '', phone: '', linkedin: '', github: '', summary: '' },
    education: [ { id: Date.now(), school: 'PCET University', degree: 'B.Tech in Computer Science', year: '2022 - 2026', cgpa: '9.2' } ],
    experience: [ { id: Date.now() + 1, company: 'Google Summer of Code', role: 'Open Source Contributor', duration: 'May 2025 - Aug 2025', desc: 'Contributed to major open-source repositories.' } ],
    projects: [ { id: Date.now() + 2, name: 'StudyStash LMS', tech: 'React, Spring Boot', desc: 'Built a comprehensive Learning Management System.', link: 'github.com/study-stash' } ],
    achievements: [ { id: Date.now() + 3, title: 'Smart India Hackathon Finalist', issuer: 'Govt. of India', year: '2025' } ],
    skills: ['JavaScript', 'React', 'Java', 'Spring Boot'],
    template: 'modern'
  };

  const [resumeData, setResumeData] = useState(() => {
    const saved = localStorage.getItem('premiumResumeData');
    if (saved) return JSON.parse(saved);
    return defaultData;
  });

  useEffect(() => {
    localStorage.setItem('premiumResumeData', JSON.stringify(resumeData));
  }, [resumeData]);

  const [activeTab, setActiveTab] = useState('personal');
  const [skillInput, setSkillInput] = useState('');
  const [skillSuggestions, setSkillSuggestions] = useState([]);
  
  // Auto-Fill Modal States
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Intelligent text parser to auto-fill forms
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8080/api/resume/extract-text', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to parse PDF");
      const text = await response.text();
      
      if (!text.trim()) {
        throw new Error("No readable text found. If this is a scanned image PDF, we cannot extract text without OCR.");
      }
      
      const newData = { ...resumeData };

      // Heuristic Name Extraction (Usually the first top standalone text without special chars)
      const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 2);
      const possibleName = lines.find(l => /^[a-zA-Z\s]{3,30}$/.test(l) && !l.toLowerCase().includes('resume'));
      if (possibleName) {
         newData.personal.name = possibleName;
      }

      // Extract Email
      const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i);
      if (emailMatch) newData.personal.email = emailMatch[0];

      // Extract Phone (Broad support for +91 9999999999, 9999999999, +1 (555) 555-5555)
      const phoneMatch = text.match(/(\+?\d{1,4}[\s-]?)?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4}/);
      if (phoneMatch) newData.personal.phone = phoneMatch[0].trim();

      // Extract Links (Relaxed without strict http/in prefix)
      const linkedinMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in\/)?([a-zA-Z0-9_-]+)\/?/i);
      if (linkedinMatch) newData.personal.linkedin = `linkedin.com/in/${linkedinMatch[1]}`;

      const githubMatch = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_-]+)\/?/i);
      if (githubMatch) newData.personal.github = `github.com/${githubMatch[1]}`;

      // Extract Skills (Regex intersection with Predefined)
      const foundSkills = PREDEFINED_SKILLS.filter(skill => 
        new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)
      );
      if (foundSkills.length > 0) {
        newData.skills = Array.from(new Set([...newData.skills, ...foundSkills]));
      }

      setResumeData(newData);
      setShowPasteModal(false);
    } catch (error) {
      console.error(error);
      alert(error.message.includes("No readable text") ? error.message : "Error parsing PDF. Please make sure the Java Backend is running and you uploaded a standard PDF format.");
    } finally {
      setIsUploading(false);
    }
  };

  // Auto-complete logic for Skills
  useEffect(() => {
    if (skillInput.trim().length > 0) {
      const filtered = PREDEFINED_SKILLS.filter(s => 
        s.toLowerCase().includes(skillInput.toLowerCase()) && 
        !resumeData.skills.includes(s)
      ).slice(0, 5); // top 5 matches
      setSkillSuggestions(filtered);
    } else {
      setSkillSuggestions([]);
    }
  }, [skillInput, resumeData.skills]);

  const addSkill = (skill) => {
    if (skill.trim() && !resumeData.skills.includes(skill)) {
      setResumeData({ ...resumeData, skills: [...resumeData.skills, skill.trim()] });
    }
    setSkillInput('');
    setSkillSuggestions([]);
  };

  const removeSkill = (skillToRemove) => {
    setResumeData({ ...resumeData, skills: resumeData.skills.filter(s => s !== skillToRemove) });
  };

  const handlePersonalChange = (e) => {
    setResumeData({ ...resumeData, personal: { ...resumeData.personal, [e.target.name]: e.target.value } });
  };

  const handleArrayChange = (field, id, key, value) => {
    const updated = resumeData[field].map(item => item.id === id ? { ...item, [key]: value } : item);
    setResumeData({ ...resumeData, [field]: updated });
  };

  const addArrayItem = (field, template) => {
    setResumeData({ ...resumeData, [field]: [...resumeData[field], { id: Date.now(), ...template }] });
  };

  const removeArrayItem = (field, id) => {
    setResumeData({ ...resumeData, [field]: resumeData[field].filter(item => item.id !== id) });
  };

  const moveArrayItem = (field, index, direction) => {
    const items = [...resumeData[field]];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= items.length) return;
    
    [items[index], items[newIndex]] = [items[newIndex], items[index]];
    setResumeData({ ...resumeData, [field]: items });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 relative z-10 font-sans">
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 print:block print:w-full print:m-0 print:p-0">
        
        {/* ======================= LEFT: EDITOR PANEL (HIDDEN IN PRINT) ======================= */}
        <div className="lg:col-span-5 flex flex-col gap-6 print:hidden h-[calc(100vh-6rem)] sticky top-24">
          
          <div className="bg-[#0b0e1e]/90 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-6 shadow-[0_0_100px_rgba(99,102,241,0.1)] relative overflow-hidden flex flex-col h-full ring-1 ring-white/5">
            <div className="flex justify-between items-start mb-1">
              <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-400 via-purple-400 to-cyan-400 flex items-center gap-2 drop-shadow-sm">
                <FiEdit3 className="text-indigo-400" /> Resume Studio Pro
              </h2>
              <button 
                onClick={() => setShowPasteModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold transition-colors"
                title="Auto-fill forms from raw text"
              >
                <FiZap className="w-3.5 h-3.5" /> Auto-Fill
              </button>
            </div>
            <p className="text-slate-400 text-xs mb-5 font-medium tracking-wide">Interactive Canvas Edition</p>
            
            {/* Template Selector */}
            <div className="flex gap-2 mb-6 p-1 bg-[#050510] rounded-2xl border border-white/5 ring-1 ring-white/5">
              <button 
                onClick={() => setResumeData({...resumeData, template: 'classic'})}
                className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 ${resumeData.template === 'classic' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'text-slate-500 hover:text-slate-300 border border-transparent'}`}
              >
                Classic ATS
              </button>
              <button 
                onClick={() => setResumeData({...resumeData, template: 'modern'})}
                className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 ${resumeData.template === 'modern' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-500 hover:text-slate-300 border border-transparent'}`}
              >
                Tech Creative
              </button>
            </div>

            {/* Interactive Stepper */}
            <div className="relative mb-6">
              {/* Connecting Line */}
              <div className="absolute top-1/2 left-0 w-full h-[2px] bg-slate-800 -z-10 -translate-y-1/2"></div>
              
              <div className="flex justify-between items-center overflow-x-auto custom-scrollbar pb-2">
                {['personal', 'education', 'experience', 'projects', 'achievements', 'skills'].map((tab, idx, arr) => {
                  const isActive = activeTab === tab;
                  const isPast = arr.indexOf(activeTab) > idx;

                  return (
                    <div key={tab} className="flex flex-col items-center gap-2 group relative bg-[#0b0e1e] px-2 min-w-[70px]">
                      <button
                        onClick={() => setActiveTab(tab)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black tracking-widest transition-all duration-300 ${
                          isActive 
                            ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)] scale-125 ring-2 ring-indigo-400/50' 
                            : isPast 
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' 
                              : 'bg-slate-800 text-slate-500 hover:bg-slate-700'
                        }`}
                      >
                         {isPast ? <FiCheck className="w-3 h-3" /> : idx + 1}
                      </button>
                      <span className={`text-[10px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${isActive ? 'text-indigo-300' : isPast ? 'text-emerald-500/70' : 'text-slate-500 group-hover:text-slate-300'}`}>
                        {tab === 'personal' ? 'Contacts' : tab}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Editor Forms - SCROLLABLE AREA */}
            <div className="space-y-4 overflow-y-auto custom-scrollbar pr-3 flex-1 pb-4">
              {activeTab === 'personal' && (
                <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="space-y-3">
                  <input type="text" name="name" value={resumeData.personal.name} onChange={handlePersonalChange} placeholder="Full Name" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 focus:bg-white/5 transition-all" />
                  <input type="email" name="email" value={resumeData.personal.email} onChange={handlePersonalChange} placeholder="Email Address" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 focus:bg-white/5 transition-all" />
                  <input type="text" name="phone" value={resumeData.personal.phone} onChange={handlePersonalChange} placeholder="Phone Number" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 focus:bg-white/5 transition-all" />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" name="linkedin" value={resumeData.personal.linkedin} onChange={handlePersonalChange} placeholder="LinkedIn URL" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 focus:bg-white/5 transition-all" />
                    <input type="text" name="github" value={resumeData.personal.github} onChange={handlePersonalChange} placeholder="GitHub URL" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 focus:bg-white/5 transition-all" />
                  </div>
                  <textarea name="summary" value={resumeData.personal.summary} onChange={handlePersonalChange} placeholder="Professional Summary" rows="4" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 focus:bg-white/5 transition-all resize-none" />
                </motion.div>
              )}

              {activeTab === 'education' && (
                <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="space-y-4">
                  {resumeData.education.map((edu, idx) => (
                    <div key={edu.id} className="p-4 bg-black/40 border border-white/10 hover:border-white/20 rounded-2xl relative group transition-all duration-300">
                      <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => moveArrayItem('education', idx, 'up')} disabled={idx === 0} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><FiChevronUp /></button>
                        <button onClick={() => moveArrayItem('education', idx, 'down')} disabled={idx === resumeData.education.length - 1} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><FiChevronDown /></button>
                        <button onClick={() => removeArrayItem('education', edu.id)} className="p-1 text-rose-500/50 hover:text-rose-400 ml-1"><FiTrash2 /></button>
                      </div>
                      <input type="text" value={edu.school} onChange={(e) => handleArrayChange('education', edu.id, 'school', e.target.value)} placeholder="School / University" className="w-full bg-transparent border-b border-indigo-500/30 px-2 py-2 text-white font-bold text-sm focus:border-indigo-400 outline-none mb-3" />
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <input type="text" value={edu.degree} onChange={(e) => handleArrayChange('education', edu.id, 'degree', e.target.value)} placeholder="Degree" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none transition-all" />
                        <input type="text" value={edu.year} onChange={(e) => handleArrayChange('education', edu.id, 'year', e.target.value)} placeholder="Year (e.g. 2022-2026)" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none transition-all" />
                      </div>
                      <input type="text" value={edu.cgpa} onChange={(e) => handleArrayChange('education', edu.id, 'cgpa', e.target.value)} placeholder="CGPA / Grade" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none transition-all" />
                    </div>
                  ))}
                  <button onClick={() => addArrayItem('education', { school: '', degree: '', year: '', cgpa: '' })} className="w-full py-3 border border-dashed border-indigo-500/30 text-indigo-400 rounded-2xl hover:bg-indigo-500/5 hover:border-indigo-500/50 transition-all flex items-center justify-center gap-2 text-sm font-bold"><FiPlus /> Add Education</button>
                </motion.div>
              )}

              {activeTab === 'experience' && (
                <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="space-y-4">
                  {resumeData.experience.map((exp, idx) => (
                    <div key={exp.id} className="p-4 bg-black/40 border border-white/10 hover:border-white/20 rounded-2xl relative group transition-all duration-300">
                      <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => moveArrayItem('experience', idx, 'up')} disabled={idx === 0} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><FiChevronUp /></button>
                        <button onClick={() => moveArrayItem('experience', idx, 'down')} disabled={idx === resumeData.experience.length - 1} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><FiChevronDown /></button>
                        <button onClick={() => removeArrayItem('experience', exp.id)} className="p-1 text-rose-500/50 hover:text-rose-400 ml-1"><FiTrash2 /></button>
                      </div>
                      <input type="text" value={exp.company} onChange={(e) => handleArrayChange('experience', exp.id, 'company', e.target.value)} placeholder="Company / Organization" className="w-full bg-transparent border-b border-indigo-500/30 px-2 py-2 text-white font-bold text-sm focus:border-indigo-400 outline-none mb-3" />
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <input type="text" value={exp.role} onChange={(e) => handleArrayChange('experience', exp.id, 'role', e.target.value)} placeholder="Role / Position" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none transition-all" />
                        <input type="text" value={exp.duration} onChange={(e) => handleArrayChange('experience', exp.id, 'duration', e.target.value)} placeholder="Duration" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none transition-all" />
                      </div>
                      <textarea value={exp.desc} onChange={(e) => handleArrayChange('experience', exp.id, 'desc', e.target.value)} placeholder="Description (Bullet points recommended)" rows="3" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none resize-none transition-all" />
                    </div>
                  ))}
                  <button onClick={() => addArrayItem('experience', { company: '', role: '', duration: '', desc: '' })} className="w-full py-3 border border-dashed border-indigo-500/30 text-indigo-400 rounded-2xl hover:bg-indigo-500/5 hover:border-indigo-500/50 transition-all flex items-center justify-center gap-2 text-sm font-bold"><FiPlus /> Add Experience</button>
                </motion.div>
              )}

              {activeTab === 'projects' && (
                <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="space-y-4">
                  {resumeData.projects.map((proj, idx) => (
                    <div key={proj.id} className="p-4 bg-black/40 border border-white/10 hover:border-white/20 rounded-2xl relative group transition-all duration-300">
                      <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => moveArrayItem('projects', idx, 'up')} disabled={idx === 0} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><FiChevronUp /></button>
                        <button onClick={() => moveArrayItem('projects', idx, 'down')} disabled={idx === resumeData.projects.length - 1} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><FiChevronDown /></button>
                        <button onClick={() => removeArrayItem('projects', proj.id)} className="p-1 text-rose-500/50 hover:text-rose-400 ml-1"><FiTrash2 /></button>
                      </div>
                      <input type="text" value={proj.name} onChange={(e) => handleArrayChange('projects', proj.id, 'name', e.target.value)} placeholder="Project Name" className="w-full bg-transparent border-b border-indigo-500/30 px-2 py-2 text-white font-bold text-sm focus:border-indigo-400 outline-none mb-3" />
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <input type="text" value={proj.tech} onChange={(e) => handleArrayChange('projects', proj.id, 'tech', e.target.value)} placeholder="Tech Stack (comma separated)" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none transition-all" />
                        <input type="text" value={proj.link} onChange={(e) => handleArrayChange('projects', proj.id, 'link', e.target.value)} placeholder="Live Link / GitHub" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none transition-all" />
                      </div>
                      <textarea value={proj.desc} onChange={(e) => handleArrayChange('projects', proj.id, 'desc', e.target.value)} placeholder="Project Description & Impact" rows="3" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none resize-none transition-all" />
                    </div>
                  ))}
                  <button onClick={() => addArrayItem('projects', { name: '', tech: '', desc: '', link: '' })} className="w-full py-3 border border-dashed border-indigo-500/30 text-indigo-400 rounded-2xl hover:bg-indigo-500/5 hover:border-indigo-500/50 transition-all flex items-center justify-center gap-2 text-sm font-bold"><FiPlus /> Add Project</button>
                </motion.div>
              )}

              {activeTab === 'achievements' && (
                <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="space-y-4">
                  {resumeData.achievements.map((ach, idx) => (
                    <div key={ach.id} className="p-4 bg-black/40 border border-white/10 hover:border-white/20 rounded-2xl relative group transition-all duration-300 flex flex-col gap-3">
                      <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => moveArrayItem('achievements', idx, 'up')} disabled={idx === 0} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><FiChevronUp /></button>
                        <button onClick={() => moveArrayItem('achievements', idx, 'down')} disabled={idx === resumeData.achievements.length - 1} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><FiChevronDown /></button>
                        <button onClick={() => removeArrayItem('achievements', ach.id)} className="p-1 text-rose-500/50 hover:text-rose-400 ml-1"><FiTrash2 /></button>
                      </div>
                      <input type="text" value={ach.title} onChange={(e) => handleArrayChange('achievements', ach.id, 'title', e.target.value)} placeholder="Achievement Title (e.g. Hackathon Winner)" className="w-full bg-transparent border-b border-indigo-500/30 px-2 py-2 text-white font-bold text-sm focus:border-indigo-400 outline-none" />
                      <div className="grid grid-cols-2 gap-3">
                        <input type="text" value={ach.issuer} onChange={(e) => handleArrayChange('achievements', ach.id, 'issuer', e.target.value)} placeholder="Issuer / Organization" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none transition-all" />
                        <input type="text" value={ach.year} onChange={(e) => handleArrayChange('achievements', ach.id, 'year', e.target.value)} placeholder="Year" className="w-full bg-white/5 border border-transparent focus:border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none transition-all" />
                      </div>
                    </div>
                  ))}
                  <button onClick={() => addArrayItem('achievements', { title: '', issuer: '', year: '' })} className="w-full py-3 border border-dashed border-indigo-500/30 text-indigo-400 rounded-2xl hover:bg-indigo-500/5 hover:border-indigo-500/50 transition-all flex items-center justify-center gap-2 text-sm font-bold"><FiAward /> Add Achievement</button>
                </motion.div>
              )}

              {activeTab === 'skills' && (
                <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="space-y-4">
                  
                  {/* Skill Auto-Complete Input */}
                  <div className="relative">
                    <input 
                      type="text" 
                      value={skillInput} 
                      onChange={(e) => setSkillInput(e.target.value)} 
                      onKeyDown={(e) => {
                         if (e.key === 'Enter' && skillInput.trim()) {
                            e.preventDefault();
                            addSkill(skillInput);
                         }
                      }}
                      placeholder="Type a skill (e.g. React) and press Enter..." 
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 focus:bg-white/5 transition-all shadow-inner" 
                    />
                    
                    {/* Auto-Complete Dropdown */}
                    <AnimatePresence>
                      {skillSuggestions.length > 0 && (
                        <motion.div 
                          initial={{opacity: 0, y: -5}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -5}}
                          className="absolute z-50 w-full mt-2 bg-[#131526]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl p-1 overflow-hidden"
                        >
                          {skillSuggestions.map((suggestion, idx) => (
                            <button
                              key={idx}
                              onClick={() => addSkill(suggestion)}
                              className="w-full text-left px-4 py-2 hover:bg-indigo-500/20 hover:text-indigo-300 text-slate-300 text-sm rounded-lg transition-colors flex items-center gap-2"
                            >
                              <FiPlus className="w-3.5 h-3.5 opacity-50" /> {suggestion}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Render Added Skills as Dynamic Tags */}
                  <div className="bg-white/[0.02] border border-white/5 p-4 rounded-2xl min-h-[150px]">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Added Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      <AnimatePresence>
                        {resumeData.skills.length === 0 && (
                           <p className="text-sm text-slate-500 italic">No skills added yet.</p>
                        )}
                        {resumeData.skills.map((skill, idx) => (
                          <motion.span 
                            initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                            key={idx} 
                            className="group flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-bold rounded-lg pr-2 hover:bg-indigo-500/20 transition-colors"
                          >
                            {skill}
                            <button onClick={() => removeSkill(skill)} className="p-0.5 rounded-md hover:bg-indigo-500/20 text-indigo-400 group-hover:text-white transition-colors">
                              <FiTrash2 className="w-3.5 h-3.5" />
                            </button>
                          </motion.span>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>

                </motion.div>
              )}

            </div>
            
            {/* Download Button pinned to bottom of editor */}
            <div className="pt-4 border-t border-white/10 shrink-0">
              <button onClick={handlePrint} className="w-full py-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:scale-[1.02] active:scale-[0.98] transition-all text-white font-black uppercase tracking-widest text-sm rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.2)] flex items-center justify-center gap-2 border border-white/20">
                <FiDownload className="w-5 h-5" /> Download Stunning PDF
              </button>
            </div>

          </div>
        </div>

        {/* ======================= AUTO-FILL MODAL ======================= */}
        <AnimatePresence>
          {showPasteModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:hidden">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 10 }} 
                animate={{ opacity: 1, scale: 1, y: 0 }} 
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="bg-[#0b0e1e] border border-white/10 rounded-3xl p-6 w-full max-w-lg shadow-[0_0_50px_rgba(0,0,0,0.5)] ring-1 ring-white/5"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <FiZap className="text-indigo-400" /> AI-Assisted Auto-Fill
                  </h3>
                  <button onClick={() => setShowPasteModal(false)} className="text-slate-400 hover:text-white transition-colors p-1"><FiX className="w-5 h-5"/></button>
                </div>
                <p className="text-sm text-slate-400 mb-4">
                  Upload your old PDF Resume. Our backend AI will extract the raw text using Apache PDFBox and auto-fill your Contact Info & Skills instantly!
                </p>
                
                <div className="relative w-full h-40 border-2 border-dashed border-indigo-500/30 rounded-2xl flex flex-col items-center justify-center bg-[#050510] hover:bg-indigo-500/5 transition-colors mb-4 group overflow-hidden">
                  <input 
                    type="file" 
                    accept=".pdf"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {!isUploading ? (
                    <>
                      <FiUploadCloud className="w-10 h-10 text-indigo-400 mb-2 group-hover:scale-110 transition-transform" />
                      <p className="text-white font-bold text-sm">Click or Drag PDF to Upload</p>
                      <p className="text-slate-500 text-xs mt-1">Extracts emails, phones & skills natively</p>
                    </>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mb-3"></div>
                      <p className="text-indigo-400 font-bold text-sm animate-pulse">Running PDFBox Extraction Engine...</p>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ======================= RIGHT: LIVE CANVAS (A4 PAGE) ======================= */}
        <div className="lg:col-span-7 flex justify-center overflow-x-auto print:block print:w-full print:overflow-visible">
          {/* A4 Aspect Ratio Canvas (210mm x 297mm) */}
          <div id="resume-canvas" className="w-[210mm] h-[297mm] bg-white text-slate-900 shadow-2xl p-10 print:shadow-none relative transition-all duration-300 mx-auto overflow-hidden">
            
            {/* TEMPLATE 1: CLASSIC MINIMAL */}
            {resumeData.template === 'classic' && (
              <div className="font-serif">
                <header className="border-b-[3px] border-slate-900 pb-5 mb-7 text-center">
                  <h1 className="text-4xl font-extrabold uppercase tracking-[0.08em] text-slate-900 mb-2">{resumeData.personal.name || 'YOUR NAME'}</h1>
                  <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-sm text-slate-700 font-medium font-sans">
                    {resumeData.personal.phone && <span>{resumeData.personal.phone}</span>}
                    {resumeData.personal.email && <><span className="text-slate-400">•</span><span>{resumeData.personal.email}</span></>}
                    {resumeData.personal.linkedin && <><span className="text-slate-400">•</span><span className="text-blue-800">{resumeData.personal.linkedin}</span></>}
                    {resumeData.personal.github && <><span className="text-slate-400">•</span><span>{resumeData.personal.github}</span></>}
                  </div>
                </header>

                {resumeData.personal.summary && (
                  <section className="mb-7">
                    <h2 className="text-[17px] font-black uppercase tracking-[0.1em] border-b border-slate-300 mb-3 pb-1 text-slate-800">Professional Summary</h2>
                    <p className="text-[14.5px] text-slate-800 leading-[1.6] font-sans text-justify">{resumeData.personal.summary}</p>
                  </section>
                )}

                {resumeData.education.length > 0 && (
                  <section className="mb-7">
                    <h2 className="text-[17px] font-black uppercase tracking-[0.1em] border-b border-slate-300 mb-3 pb-1 text-slate-800">Education</h2>
                    <div className="space-y-4 font-sans">
                      {resumeData.education.map(item => (
                        <div key={item.id} className="flex justify-between items-start">
                          <div>
                            <h3 className="font-bold text-[15px] text-slate-900 leading-tight">{item.school}</h3>
                            <p className="text-[14px] text-slate-700 italic mt-0.5">{item.degree}</p>
                          </div>
                          <div className="text-right whitespace-nowrap">
                            <p className="text-[13px] font-bold text-slate-800 uppercase tracking-wider">{item.year}</p>
                            <p className="text-[12px] font-bold text-slate-600 mt-1">CGPA: {item.cgpa}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {resumeData.experience.length > 0 && (
                  <section className="mb-7">
                    <h2 className="text-[17px] font-black uppercase tracking-[0.1em] border-b border-slate-300 mb-3 pb-1 text-slate-800">Experience</h2>
                    <div className="space-y-5 font-sans">
                      {resumeData.experience.map(item => (
                        <div key={item.id}>
                          <div className="flex justify-between items-baseline mb-1">
                            <h3 className="font-bold text-slate-900 text-[15px]">{item.company} <span className="font-medium text-slate-700 italic text-[14px] ml-1.5 border-l border-slate-400 pl-1.5">{item.role}</span></h3>
                            <span className="text-[13px] font-bold text-slate-800 uppercase tracking-wider whitespace-nowrap">{item.duration}</span>
                          </div>
                          <p className="text-[14px] text-slate-800 leading-[1.6] text-justify">
                            {item.desc.split('\n').map((line, i) => (
                              <span key={i} className="block mb-0.5">{line.startsWith('-') ? '• ' + line.substring(1).trim() : line}</span>
                            ))}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {resumeData.projects.length > 0 && (
                  <section className="mb-7">
                    <h2 className="text-[17px] font-black uppercase tracking-[0.1em] border-b border-slate-300 mb-3 pb-1 text-slate-800">Projects</h2>
                    <div className="space-y-5 font-sans">
                      {resumeData.projects.map(item => (
                        <div key={item.id}>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-bold text-slate-900 text-[15px]">{item.name}</h3>
                            {item.tech && <span className="text-[11px] px-2 py-0.5 bg-slate-100 border border-slate-300 text-slate-800 rounded-lg font-semibold tracking-wide">{item.tech.replace(/,/g, ' • ')}</span>}
                          </div>
                          <p className="text-[14px] text-slate-800 leading-[1.6] text-justify mt-1">{item.desc}</p>
                          {item.link && <a href={`https://${item.link.replace(/^https?:\/\//, '')}`} className="text-[13px] text-slate-600 font-medium underline mt-1 block">{item.link}</a>}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {resumeData.achievements.length > 0 && (
                  <section className="mb-7">
                    <h2 className="text-[17px] font-black uppercase tracking-[0.1em] border-b border-slate-300 mb-3 pb-1 text-slate-800">Achievements</h2>
                    <div className="space-y-3 font-sans">
                      {resumeData.achievements.map(item => (
                        <div key={item.id} className="flex justify-between items-baseline">
                          <div className="flex items-center gap-2">
                             <FiAward className="text-slate-600" />
                             <h3 className="font-bold text-[14.5px] text-slate-900">{item.title}</h3>
                             {item.issuer && <span className="text-[13px] text-slate-600 italic border-l border-slate-300 pl-2 ml-1">{item.issuer}</span>}
                          </div>
                          <span className="text-[13px] font-bold text-slate-800">{item.year}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {resumeData.skills.length > 0 && (
                  <section className="mb-6">
                    <h2 className="text-[17px] font-black uppercase tracking-[0.1em] border-b border-slate-300 mb-3 pb-1 text-slate-800">Skills</h2>
                    <p className="text-[14.5px] text-slate-800 font-sans leading-relaxed font-medium">
                      {resumeData.skills.join('  •  ')}
                    </p>
                  </section>
                )}

              </div>
            )}

            {/* TEMPLATE 2: MODERN TECH CREATIVE */}
            {resumeData.template === 'modern' && (
              <div className="font-sans flex h-full min-h-[277mm]">
                
                {/* Left Accent Column */}
                <div className="w-[32%] bg-[#0f172a] text-white p-7 rounded-l-[1rem] print:rounded-none flex flex-col h-full absolute top-0 bottom-0 left-0">
                  <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 via-cyan-400 to-teal-400 rounded-full mb-6 flex items-center justify-center shadow-xl border-4 border-slate-800">
                    <span className="text-4xl font-black text-white drop-shadow-md">{resumeData.personal.name ? resumeData.personal.name.charAt(0) : 'S'}</span>
                  </div>
                  
                  <h2 className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.15em] mb-4 border-b border-slate-700 pb-2">Contact</h2>
                  <div className="space-y-4 text-[13px] text-slate-300 mb-10 break-words font-medium">
                    {resumeData.personal.email && <p className="flex flex-col"><span className="text-white font-bold text-[11px] uppercase tracking-widest opacity-60 mb-0.5">Email</span>{resumeData.personal.email}</p>}
                    {resumeData.personal.phone && <p className="flex flex-col"><span className="text-white font-bold text-[11px] uppercase tracking-widest opacity-60 mb-0.5">Phone</span>{resumeData.personal.phone}</p>}
                    {resumeData.personal.linkedin && <p className="flex flex-col"><span className="text-white font-bold text-[11px] uppercase tracking-widest opacity-60 mb-0.5">LinkedIn</span>{resumeData.personal.linkedin}</p>}
                    {resumeData.personal.github && <p className="flex flex-col"><span className="text-white font-bold text-[11px] uppercase tracking-widest opacity-60 mb-0.5">GitHub</span>{resumeData.personal.github}</p>}
                  </div>

                  {resumeData.education.length > 0 && (
                    <div className="mb-10">
                      <h2 className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.15em] mb-4 border-b border-slate-700 pb-2">Education</h2>
                      <div className="space-y-4">
                        {resumeData.education.map(item => (
                          <div key={item.id}>
                            <h3 className="font-bold text-white text-[14px] leading-tight mb-1">{item.school}</h3>
                            <p className="text-[12px] text-indigo-200 mb-1">{item.degree}</p>
                            <div className="flex justify-between items-center text-[11px] font-bold text-slate-400">
                              <span>{item.year}</span>
                              <span className="bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded">CGPA {item.cgpa}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {resumeData.skills.length > 0 && (
                    <div className="mt-auto pb-4">
                      <h2 className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.15em] mb-4 border-b border-slate-700 pb-2">Top Skills</h2>
                      <div className="flex flex-wrap gap-2">
                        {resumeData.skills.map((skill, i) => (
                          <span key={i} className="px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-[12px] font-semibold text-white shadow-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Light Column */}
                <div className="w-[68%] bg-white p-8 pl-10 absolute top-0 bottom-0 right-0">
                  <h1 className="text-[40px] font-black text-slate-900 leading-none mb-2 tracking-tight">{resumeData.personal.name || 'YOUR NAME'}</h1>
                  <h2 className="text-[15px] font-bold text-indigo-600 uppercase tracking-widest mb-7">Software Engineer</h2>

                  {resumeData.personal.summary && (
                    <div className="mb-8">
                      <p className="text-[14px] text-slate-600 leading-[1.7]">{resumeData.personal.summary}</p>
                    </div>
                  )}

                  {resumeData.experience.length > 0 && (
                    <div className="mb-8">
                      <h2 className="text-[16px] font-black text-slate-900 uppercase tracking-[0.1em] mb-5 flex items-center gap-3">
                        <span className="w-8 h-[2px] bg-indigo-500"></span> Experience
                      </h2>
                      <div className="space-y-6">
                        {resumeData.experience.map(item => (
                          <div key={item.id} className="relative pl-4 border-l-2 border-slate-100">
                            <span className="absolute -left-[5px] top-2 w-2 h-2 rounded-full bg-indigo-500 ring-4 ring-white"></span>
                            <div className="flex justify-between items-start mb-1">
                              <h3 className="font-bold text-slate-900 text-[16px] leading-none">{item.role}</h3>
                              <span className="text-[12px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md tracking-wide whitespace-nowrap">{item.duration}</span>
                            </div>
                            <h4 className="text-[14px] font-bold text-slate-500 mb-2">{item.company}</h4>
                            <p className="text-[13.5px] text-slate-600 leading-[1.6]">
                               {item.desc.split('\n').map((line, i) => (
                                <span key={i} className="block mb-0.5">{line.startsWith('-') ? '• ' + line.substring(1).trim() : line}</span>
                              ))}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {resumeData.projects.length > 0 && (
                    <div className="mb-8">
                      <h2 className="text-[16px] font-black text-slate-900 uppercase tracking-[0.1em] mb-5 flex items-center gap-3">
                        <span className="w-8 h-[2px] bg-cyan-500"></span> Technical Projects
                      </h2>
                      <div className="grid grid-cols-1 gap-5">
                        {resumeData.projects.map(item => (
                          <div key={item.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-cyan-400"></div>
                            <div className="flex justify-between items-start mb-2">
                               <h3 className="font-bold text-slate-900 text-[15px]">{item.name}</h3>
                               {item.link && <a href={`https://${item.link.replace(/^https?:\/\//, '')}`} className="text-[12px] font-bold text-cyan-600 underline">{item.link}</a>}
                            </div>
                            <p className="text-[12px] font-bold text-slate-500 mb-2 flex flex-wrap gap-1">
                               {item.tech.split(',').map((t, i) => <span key={i} className="bg-white px-2 py-0.5 rounded shadow-sm border border-slate-200 text-slate-600">{t.trim()}</span>)}
                            </p>
                            <p className="text-[13px] text-slate-600 leading-[1.6]">{item.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {resumeData.achievements.length > 0 && (
                    <div className="mb-4">
                      <h2 className="text-[16px] font-black text-slate-900 uppercase tracking-[0.1em] mb-4 flex items-center gap-3">
                        <span className="w-8 h-[2px] bg-teal-400"></span> Achievements
                      </h2>
                      <div className="grid grid-cols-2 gap-4">
                        {resumeData.achievements.map((item, i) => (
                           <div key={i} className="flex gap-3 items-start">
                             <div className="mt-1 w-6 h-6 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
                               <FiCheck className="w-3.5 h-3.5 text-teal-600" />
                             </div>
                             <div>
                               <h3 className="font-bold text-slate-900 text-[13px] leading-tight">{item.title}</h3>
                               <p className="text-[12px] text-slate-500 mt-0.5 font-medium">{item.issuer} • {item.year}</p>
                             </div>
                           </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Global Print CSS to ensure A4 rendering hides everything else */}
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 0 !important;
          }
          html, body, #root {
            width: 210mm !important;
            height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            background: white;
          }
          body * {
            visibility: hidden;
          }
          .print\\:block, .print\\:block * {
            visibility: visible;
          }
          .print\\:block {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            overflow: hidden !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          
          /* Hide scrollbars during print */
          ::-webkit-scrollbar {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
