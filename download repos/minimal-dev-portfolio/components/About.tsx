"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

const stats = [
  { label: "Years Experience", value: "5+" },
  { label: "Projects Completed", value: "30+" },
  { label: "Happy Clients", value: "20+" },
];

export default function About() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about" className="py-24 px-6">
      <div className="max-w-5xl mx-auto" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-sm font-medium text-accent uppercase tracking-wider mb-2">
            About
          </h2>
          <div className="grid md:grid-cols-2 gap-12 mt-8">
            <div>
              <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                I'm a full-stack developer with a passion for building clean,
                efficient, and user-friendly applications. I specialize in
                modern web technologies and enjoy turning complex problems into
                simple, elegant solutions.
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                When I'm not coding, you'll find me contributing to open-source
                projects, writing about web development, or exploring new
                technologies. I believe in writing code that is maintainable,
                tested, and accessible.
              </p>
            </div>
            <div className="flex items-center">
              <div className="grid grid-cols-3 gap-6 w-full">
                {stats.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
                    className="text-center"
                  >
                    <p className="text-3xl font-bold text-accent">{stat.value}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                      {stat.label}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
