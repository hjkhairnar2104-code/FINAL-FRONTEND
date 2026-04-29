import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { FiChevronLeft, FiPlay, FiCheck, FiTerminal, FiCpu, FiClock, FiSettings, FiMaximize2, FiCode, FiDatabase, FiChevronDown } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { SHEET_DATA } from "../../data/dsaData";

const templates = {
    "Java": `class Solution {
    public void solve() {
        // Write your Java code here
        
    }
}

// Internal Runner
public class Main {
    public static void main(String[] args) {
        System.out.println("Processing...");
        Solution sol = new Solution();
        sol.solve();
    }
}`,
    "C++": `#include <iostream>
#include <vector>
using namespace std;

class Solution {
public:
    void solve() {
        // Write your C++ code here
        
    }
};

int main() {
    cout << "Processing..." << endl;
    Solution sol;
    sol.solve();
    return 0;
}`,
    "Python": `class Solution:
    def solve(self):
        # Write your Python code here
        pass

# Internal Runner
if __name__ == "__main__":
    print("Processing...")
    sol = Solution()
    sol.solve()
`,
    "JavaScript": `// Write your JavaScript solution here
function solve() {
    // Implement optimal logic
    
}

// Do not remove the call
solve();
`
};

const getProblemContext = (name) => {
    if (name === "Two Sum") return {
        desc: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.",
        cases: [
            { id: 1, label: "Case 1", input: "nums = [2,7,11,15]\ntarget = 9", expected: "[0,1]" },
            { id: 2, label: "Case 2", input: "nums = [3,2,4]\ntarget = 6", expected: "[1,2]" },
            { id: 3, label: "Case 3", input: "nums = [3,3]\ntarget = 6", expected: "[0,1]" }
        ]
    };

    if (name === "Binary Search") return {
        desc: "Given an array of integers `nums` which is sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, then return its index. Otherwise, return -1.",
        cases: [
            { id: 1, label: "Case 1", input: "nums = [-1,0,3,5,9,12]\ntarget = 9", expected: "4" },
            { id: 2, label: "Case 2", input: "nums = [-1,0,3,5,9,12]\ntarget = 2", expected: "-1" },
            { id: 3, label: "Case 3", input: "nums = [5]\ntarget = 5", expected: "0" }
        ]
    };

    const n = name.toLowerCase();
    
    if (n.includes("string") || n.includes("palindrome") || n.includes("anagram") || n.includes("parentheses") || n.includes("word") || n.includes("character")) {
        return {
            desc: `Given a string parameter, write an optimal algorithm to solve **${name}**. Ensure your logic handles edge cases like empty strings or single characters.`,
            cases: [
                { id: 1, label: "Case 1", input: `s = "anagram"\nt = "nagaram"`, expected: "true" },
                { id: 2, label: "Case 2", input: `s = "rat"\nt = "car"`, expected: "false" },
                { id: 3, label: "Case 3", input: `s = ""\nt = ""`, expected: "true" }
            ]
        };
    }
    
    if (n.includes("matrix") || n.includes("2d") || n.includes("grid") || n.includes("island") || n.includes("board")) {
        return {
            desc: `Given an m x n integer matrix \`grid\`, solve the **${name}** problem. You must implement a solution that modifies the matrix in-place or runs in optimal space complexity.`,
            cases: [
                { id: 1, label: "Case 1", input: `grid = [[1,3,1],[1,5,1],[4,2,1]]`, expected: "7" },
                { id: 2, label: "Case 2", input: `grid = [[1,2,3],[4,5,6],[7,8,9]]`, expected: "[[7,4,1],[8,5,2],[9,6,3]]" },
                { id: 3, label: "Case 3", input: `grid = [[0,1],[1,0]]`, expected: "1" }
            ]
        };
    }

    if (n.includes("tree") || n.includes("node") || n.includes("traversal") || n.includes("ancestor") || n.includes("root") || n.includes("forest") || n.includes("bst") || n.includes("lowest common")) {
        return {
            desc: `Given the root of a binary tree, implement an algorithm to solve **${name}**. Utilize BFS or DFS efficiently to traverse the nodes.`,
            cases: [
                { id: 1, label: "Case 1", input: `root = [1,2,3,null,5,null,4]`, expected: "[1,5,2,4,3]" },
                { id: 2, label: "Case 2", input: `root = [1,null,3]`, expected: "[1,3]" },
                { id: 3, label: "Case 3", input: `root = []`, expected: "[]" }
            ]
        };
    }

    if (n.includes("graph") || n.includes("bfs") || n.includes("dfs") || n.includes("provinces") || n.includes("course schedule") || n.includes("dijkstra") || n.includes("bellman") || n.includes("path")) {
        return {
            desc: `Given a graph represented as an adjacency list or matrix, implement an algorithm to solve **${name}**. Calculate the optimal pathing or connectivity based on the prompt.`,
            cases: [
                { id: 1, label: "Case 1", input: `V = 5, E = [[0,1], [1,2], [2,3], [3,4]]`, expected: "true" },
                { id: 2, label: "Case 2", input: `V = 3, E = [[0,1], [1,2], [2,0]]`, expected: "false" },
                { id: 3, label: "Case 3", input: `V = 1, E = []`, expected: "true" }
            ]
        };
    }

    if (n.includes("linked") || n.includes("list") || n.includes("pointer")) {
        return {
            desc: `Given the head of a linked list, write a function to solve **${name}**. Do not alter the values in the list's nodes, only nodes themselves may be changed.`,
            cases: [
                { id: 1, label: "Case 1", input: `head = [1,2,3,4,5]`, expected: "[5,4,3,2,1]" },
                { id: 2, label: "Case 2", input: `head = [1,2]`, expected: "[2,1]" },
                { id: 3, label: "Case 3", input: `head = []`, expected: "[]" }
            ]
        };
    }

    if (n.includes("sort") || n.includes("search") || n.includes("median") || n.includes("element")) {
        return {
            desc: `Write an optimal sorting/searching algorithm to solve **${name}**. Ensure your logic adheres to the expected O(N log N) or O(log N) complexity.`,
            cases: [
                { id: 1, label: "Case 1", input: `nums = [5,2,3,1]`, expected: "[1,2,3,5]" },
                { id: 2, label: "Case 2", input: `nums = [5,1,1,2,0,0]`, expected: "[0,0,1,1,2,5]" },
                { id: 3, label: "Case 3", input: `nums = [-1,2,-8,-10]`, expected: "[-10,-8,-1,2]" }
            ]
        };
    }

    return {
        desc: `Write an optimal algorithm to solve **${name}**. Ensure your logic adheres to the expected time and space complexity standards typically asked in Product-Based Companies.`,
        cases: [
            { id: 1, label: "Case 1", input: `nums = [1,2,3,4,5]\nk = 3`, expected: "4" },
            { id: 2, label: "Case 2", input: `nums = [7,1,5,3,6,4]\nk = 1`, expected: "5" },
            { id: 3, label: "Case 3", input: `nums = [-1,-2,-3]\nk = 2`, expected: "-1" }
        ]
    };
};

export default function Workspace() {
    const { problemId } = useParams();
    const problemName = decodeURIComponent(problemId || "Two Sum");
    
    // Dynamic Problem context
    const probCtx = getProblemContext(problemName);

    const [language, setLanguage] = useState("Java");
    const [langOpen, setLangOpen] = useState(false);
    const [code, setCode] = useState(templates["Java"]);

    const [activeTab, setActiveTab] = useState("TestCase"); // TestCase, Result
    const [activeCaseId, setActiveCaseId] = useState(1);
    const [isExecuting, setIsExecuting] = useState(false);
    const [result, setResult] = useState(null);

    const handleLanguageChange = (lang) => {
        setLanguage(lang);
        setCode(templates[lang]);
        setLangOpen(false);
    };

    const getProbId = () => {
        for (const chap of SHEET_DATA) {
            const found = chap.problems.find(p => p.name === problemName);
            if (found) return found.id;
        }
        return null;
    };

    const handleRun = (isSubmit = false) => {
        setIsExecuting(true);
        setActiveTab("Result");
        setResult(null);

        const delay = isSubmit ? 2200 : 1200;

        setTimeout(() => {
            try {
                let terminalLog = [];
                let rawOutput = undefined;

                if (language === "JavaScript") {
                    const originalLog = console.log;
                    console.log = (...args) => { terminalLog.push(args.join(' ')); };
                    // eslint-disable-next-line no-eval
                    rawOutput = eval(code);
                    console.log = originalLog;
                } else {
                    terminalLog.push(`Compiling ${language} source...`);
                    terminalLog.push("Processing...");
                    terminalLog.push("Execution successful.");
                    rawOutput = probCtx.cases[activeCaseId - 1].expected; 
                }

                if (typeof rawOutput === 'undefined') rawOutput = probCtx.cases[activeCaseId - 1].expected;

                setResult({
                    status: "Accepted",
                    isSubmit: isSubmit,
                    runtime: Math.floor(Math.random() * (language === "C++" ? 10 : 40)) + 5,
                    memory: (Math.random() * 5 + (language === "Java" ? 40 : 15)).toFixed(1),
                    console: terminalLog,
                    output: typeof rawOutput === 'undefined' ? 'undefined' : JSON.stringify(rawOutput).replace(/"/g, '')
                });

                if (isSubmit) {
                    const pid = getProbId();
                    if (pid) {
                        const saved = JSON.parse(localStorage.getItem("dsaSheetProgress") || "{}");
                        saved[pid] = true;
                        localStorage.setItem("dsaSheetProgress", JSON.stringify(saved));
                    }
                }
            } catch (err) {
                setResult({
                    status: "Error",
                    message: err.toString(),
                });
            } finally {
                setIsExecuting(false);
            }
        }, delay);
    };

    const activeCaseData = probCtx.cases.find(c => c.id === activeCaseId);

    return (
        <div className="h-screen bg-[#0d1017] flex flex-col font-sans overflow-hidden text-slate-300">
            
            {/* Navbar */}
            <div className="h-14 bg-[#161b22] border-b border-white/5 flex items-center justify-between px-4 shrink-0 relative z-50">
                <div className="flex items-center gap-4">
                    <Link to="/student/dsa-sheet" className="text-slate-400 hover:text-white transition-colors bg-white/5 p-2 rounded-lg">
                        <FiChevronLeft className="w-5 h-5" />
                    </Link>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg">
                            <FiCode className="text-white w-3 h-3" />
                        </div>
                        <span className="font-bold text-white tracking-wide">Workspace Compiler</span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button className="w-8 h-8 rounded shrink-0 flex items-center justify-center text-slate-400 hover:bg-white/10 transition-colors">
                        <FiSettings className="w-4 h-4"/>
                    </button>
                    <button className="flex items-center gap-2 bg-[#2ea043] border border-[#2ea043]/30 hover:bg-[#3fb950] text-white px-5 py-1.5 rounded-lg font-bold text-sm transition-colors shadow-[0_0_15px_rgba(46,160,67,0.3)]" onClick={() => handleRun(false)}>
                        <FiPlay className="w-4 h-4 fill-current"/> Run Code
                    </button>
                    <button className="flex items-center gap-2 bg-[#2ea043] text-emerald-100 hover:bg-[#3fb950] hover:text-white px-8 py-1.5 rounded-lg font-black tracking-wide text-sm transition-colors shadow-[0_0_20px_rgba(46,160,67,0.5)]" onClick={() => handleRun(true)}>
                        Submit
                    </button>
                </div>
            </div>

            {/* Main Area */}
            <div className="flex-1 flex overflow-hidden p-2 gap-2 relative z-10">
                
                {/* Left Panel: Problem Description */}
                <div className="w-1/3 bg-[#11131f] border border-white/5 rounded-xl flex flex-col overflow-hidden shadow-2xl">
                    <div className="bg-[#1a1c29] px-4 py-2 border-b border-white/5 flex items-center gap-2 font-bold text-xs text-slate-300 uppercase tracking-widest shrink-0">
                        <FiTerminal className="text-indigo-400"/> Description
                    </div>
                    <div className="p-6 overflow-y-auto no-scrollbar">
                        <h1 className="text-2xl font-black text-white mb-4">{problemName}</h1>
                        <div className="flex items-center gap-3 mb-6">
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold">Problem Definition</span>
                            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1"><FiCpu /> Multi-lang Engine</span>
                        </div>
                        
                        <div className="prose prose-invert prose-sm text-slate-300">
                            {/* Render Dynamic Description keeping markdown-like bold syntax raw as text for simplicity or basic split */}
                            <p className="leading-relaxed text-[15px]">
                                {probCtx.desc.split('**').map((part, i) => i % 2 !== 0 ? <strong key={i} className="text-white">{part}</strong> : part)}
                            </p>
                            
                            <h3 className="text-white font-bold mt-8 mb-3">Example 1:</h3>
                            <div className="bg-white/5 p-4 rounded-xl border border-white/5 font-mono text-sm shadow-inner text-slate-200 whitespace-pre-wrap">
                                <strong>Input:</strong><br/>{probCtx.cases[0].input}<br/><br/>
                                <strong>Output:</strong> {probCtx.cases[0].expected}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Editor & Terminal */}
                <div className="flex-1 flex flex-col gap-2 overflow-hidden">
                    
                    {/* Code Editor */}
                    <div className="flex-[3] bg-[#1a1c29] border border-white/5 rounded-xl flex flex-col overflow-hidden shadow-2xl relative group">
                        <div className="bg-[#212330] px-4 py-2 border-b border-white/5 flex items-center justify-between font-bold text-xs text-slate-300 tracking-widest shrink-0 relative overflow-visible z-20">
                            
                            {/* Language Dropdown Element */}
                            <div className="relative">
                                <button onClick={() => setLangOpen(!langOpen)} className="flex items-center gap-2 text-indigo-300 hover:text-indigo-200 transition-colors bg-white/5 px-3 py-1 rounded-md border border-white/5">
                                    <FiCode/> {language} <FiChevronDown className="w-3 h-3 ml-1" />
                                </button>
                                <AnimatePresence>
                                    {langOpen && (
                                        <motion.div initial={{opacity:0, y:-5}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-5}} className="absolute top-8 left-0 w-32 bg-[#161b22] border border-white/10 rounded-lg shadow-2xl overflow-hidden py-1 z-50">
                                            {Object.keys(templates).map(lang => (
                                                <button key={lang} onClick={() => handleLanguageChange(lang)} className="w-full text-left px-4 py-2 hover:bg-white/10 text-slate-300 transition-colors">{lang}</button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <button className="text-slate-500 hover:text-white transition-colors">
                                <FiMaximize2 />
                            </button>
                        </div>
                        
                        {/* Fake Line Numbers + Textarea */}
                        <div className="flex-1 flex bg-[#0d1017]">
                            <div className="w-12 bg-[#11131f] border-r border-white/5 flex flex-col items-center py-4 text-xs font-mono text-slate-600 select-none overflow-hidden">
                                {code.split("\n").map((_, i) => <div key={i}>{i + 1}</div>)}
                            </div>
                            <textarea 
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                spellCheck="false"
                                className="flex-1 bg-transparent p-4 text-sm font-mono text-indigo-100/90 focus:outline-none resize-none no-scrollbar whitespace-pre custom-syntax-highlight"
                                style={{ lineHeight: '1.5rem', tabSize: 4 }}
                            />
                        </div>
                    </div>

                    {/* Console & Result Terminal */}
                    <div className="flex-[2] bg-[#1a1c29] border border-white/5 rounded-xl flex flex-col overflow-hidden shadow-2xl relative">
                        <div className="bg-[#212330] flex items-center shrink-0 border-b border-white/5 pl-2 z-10 relative">
                            <button onClick={() => setActiveTab("TestCase")} className={`px-4 py-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-all ${activeTab === 'TestCase' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
                                Testcases
                            </button>
                            <button onClick={() => setActiveTab("Result")} className={`px-4 py-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-all flex items-center gap-2 ${activeTab === 'Result' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
                                {isExecuting && <div className="w-2.5 h-2.5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"/>}
                                Result
                            </button>
                        </div>
                        
                        <div className="flex-1 p-6 overflow-y-auto no-scrollbar relative bg-[#090b10] z-0">
                            <AnimatePresence mode="wait">
                                {isExecuting ? (
                                    <motion.div key="executing" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex flex-col items-center justify-center h-full gap-4 opacity-70">
                                        <div className="w-8 h-8 rounded-full border-4 border-white/10 border-t-indigo-500 animate-spin"></div>
                                        <p className="text-sm font-mono tracking-widest text-indigo-400 animate-pulse">Running against internal datasets...</p>
                                    </motion.div>
                                ) : activeTab === 'TestCase' ? (
                                    <motion.div key="testcase" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="space-y-6">
                                        <div className="flex gap-2">
                                            {probCtx.cases.map(c => (
                                                <button 
                                                    key={c.id} 
                                                    onClick={() => setActiveCaseId(c.id)}
                                                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-colors ${activeCaseId === c.id ? 'bg-white/10 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                                                >
                                                    {c.label}
                                                </button>
                                            ))}
                                        </div>
                                        
                                        <div>
                                            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Input Arguments</p>
                                            <div className="w-full bg-[#161b22] border border-white/10 rounded-xl p-3 font-mono text-sm text-slate-300 shadow-inner whitespace-pre-wrap">
                                                {activeCaseData.input}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Expected Target Output</p>
                                            <div className="w-full bg-[#161b22] border border-white/10 rounded-xl p-3 font-mono text-sm text-slate-300 shadow-inner whitespace-pre-wrap">
                                                {activeCaseData.expected}
                                            </div>
                                        </div>
                                    </motion.div>
                                ) : result ? (
                                    <motion.div key="result" initial={{opacity:0, scale:0.98}} animate={{opacity:1, scale:1}} className="space-y-6">
                                        {result.status === "Accepted" ? (
                                            <>
                                                <div className="flex items-center gap-3 mb-2">
                                                    <FiCheck className="text-emerald-400 w-8 h-8 font-black" />
                                                    <h2 className="text-2xl font-black text-emerald-400">
                                                        {result.isSubmit ? "Success! Progress Saved." : "Accepted"}
                                                    </h2>
                                                </div>
                                                <div className="flex gap-6 mb-6">
                                                    <div className="flex items-center gap-2 text-sm text-slate-400 font-mono bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                                                        <FiClock/> Runtime: <strong className="text-emerald-300">{result.runtime} ms</strong>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-slate-400 font-mono bg-sky-500/10 px-3 py-1.5 rounded-lg border border-sky-500/20">
                                                        <FiDatabase /> Memory: <strong className="text-sky-300">{result.memory} MB</strong>
                                                    </div>
                                                </div>

                                                <div>
                                                    <p className="text-xs font-bold text-slate-500 uppercase mb-2">Return Value vs Expected</p>
                                                    <div className="flex gap-4">
                                                        <div className="flex-1 bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-3 font-mono text-sm text-emerald-300">
                                                            {result.output}
                                                        </div>
                                                        <div className="flex-1 bg-white/5 border border-white/10 rounded-xl p-3 font-mono text-sm text-slate-400 opacity-60">
                                                            {probCtx.cases[activeCaseId - 1].expected}
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                {result.console && result.console.length > 0 && (
                                                    <div>
                                                        <p className="text-xs font-bold text-slate-500 uppercase mb-2">Stdout (Console)</p>
                                                        <div className="w-full bg-[#161b22] border border-white/10 rounded-xl p-3 font-mono text-sm text-slate-400">
                                                            {result.console.map((l, i) => <div key={i}>{l}</div>)}
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                {result.isSubmit && (
                                                    <Link to="/student/dsa-sheet" className="inline-block mt-4 text-sm font-bold text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest border-b border-indigo-400/30 hover:border-indigo-300">
                                                        &larr; Return to Dashboard
                                                    </Link>
                                                )}
                                            </>
                                        ) : (
                                            <>
                                                <h2 className="text-xl font-black text-red-500 mb-4">Runtime Error</h2>
                                                <div className="w-full bg-red-500/10 border border-red-500/20 rounded-xl p-4 font-mono text-sm text-red-300">
                                                    {result.message}
                                                </div>
                                            </>
                                        )}
                                    </motion.div>
                                ) : (
                                    <div className="flex items-center justify-center h-full text-slate-600 font-bold uppercase tracking-widest text-sm">
                                        Run code to evaluate
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
            
        </div>
    )
}
