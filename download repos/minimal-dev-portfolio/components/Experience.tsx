"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const experience = [
  {
    role: "Senior Developer",
    company: "Company Name",
    period: "2022 - Present",
    description:
      "Lead development of client-facing web applications. Architected scalable solutions and mentored junior developers.",
  },
  {
    role: "Full-Stack Developer",
    company: "Company Name",
    period: "2020 - 2022",
    description:
      "Built and maintained multiple web applications using React and Node.js. Improved CI/CD pipelines and reduced deployment time by 40%.",
  },
  {
    role: "Frontend Developer",
    company: "Company Name",
    period: "2018 - 2020",
    description:
      "Developed responsive user interfaces and implemented design systems. Collaborated with design and product teams on feature delivery.",
  },
];

export default function Experience() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="experience" className="py-24 px-6 bg-gray-50 dark:bg-slate-800/50">
      <div className="max-w-5xl mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-sm font-medium text-accent uppercase tracking-wider mb-2">
            Experience
          </h2>
          <p className="text-2xl font-semibold mb-12">
            Where I've worked
          </p>
        </motion.div>
        <div className="space-y-8">
          {experience.map((job, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -30 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.15 * i }}
              className="relative pl-8 border-l-2 border-gray-200 dark:border-slate-700"
            >
              <div className="absolute left-[-5px] top-1.5 w-2 h-2 rounded-full bg-accent" />
              <p className="text-sm text-accent font-medium">{job.period}</p>
              <h3 className="text-lg font-semibold mt-1">{job.role}</h3>
              <p className="text-gray-500 dark:text-gray-500 text-sm">{job.company}</p>
              <p className="text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
                {job.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
