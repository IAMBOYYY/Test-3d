"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const skills = [
  "JavaScript", "TypeScript", "React", "Next.js", "Node.js",
  "Python", "PostgreSQL", "MongoDB", "Redis", "Docker",
  "AWS", "Git", "GraphQL", "REST APIs", "Tailwind CSS",
  "Framer Motion", "CI/CD", "Testing",
];

export default function Skills() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="skills" className="py-24 px-6">
      <div className="max-w-5xl mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-sm font-medium text-accent uppercase tracking-wider mb-2">
            Skills
          </h2>
          <p className="text-2xl font-semibold mb-12">
            Technologies I work with
          </p>
        </motion.div>
        <div className="flex flex-wrap gap-3">
          {skills.map((skill, i) => (
            <motion.span
              key={skill}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.3, delay: 0.05 * i }}
              className="px-4 py-2 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium border border-gray-200 dark:border-slate-700 hover:border-accent/50 hover:text-accent transition-all duration-200"
            >
              {skill}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}
