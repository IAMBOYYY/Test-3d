"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const projects = [
  {
    title: "Project One",
    description:
      "A full-stack web application with real-time features and modern UI design.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind"],
    demo: "https://example.com",
    github: "https://github.com",
  },
  {
    title: "Project Two",
    description:
      "Mobile-first e-commerce platform with payment integration and inventory management.",
    tech: ["React", "Node.js", "Stripe", "MongoDB"],
    demo: "https://example.com",
    github: "https://github.com",
  },
  {
    title: "Project Three",
    description:
      "Open-source developer tool for automating repetitive workflows and deployments.",
    tech: ["TypeScript", "CLI", "Docker", "GitHub Actions"],
    github: "https://github.com",
  },
  {
    title: "Project Four",
    description:
      "Real-time analytics dashboard with data visualization and custom reporting.",
    tech: ["React", "D3.js", "WebSocket", "Redis"],
    demo: "https://example.com",
    github: "https://github.com",
  },
];

export default function Projects() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="projects" className="py-24 px-6 bg-gray-50 dark:bg-slate-800/50">
      <div className="max-w-5xl mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-sm font-medium text-accent uppercase tracking-wider mb-2">
            Projects
          </h2>
          <p className="text-2xl font-semibold mb-12">
            Selected work
          </p>
        </motion.div>
        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((project, i) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.1 }}
              className="group p-6 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-accent/50 dark:hover:border-accent/50 transition-all duration-300"
            >
              <h3 className="text-lg font-semibold mb-2 group-hover:text-accent transition-colors">
                {project.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 leading-relaxed">
                {project.description}
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 rounded-full"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <div className="flex gap-4 text-sm">
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline"
                  >
                    Live Demo
                  </a>
                )}
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 hover:text-accent transition-colors"
                >
                  Source Code
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
