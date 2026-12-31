"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

export default function Contact() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="contact" className="py-24 px-6">
      <div className="max-w-2xl mx-auto text-center" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-sm font-medium text-accent uppercase tracking-wider mb-2">
            Contact
          </h2>
          <p className="text-3xl font-semibold mb-4">
            Let's work together
          </p>
          <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
            I'm currently available for freelance work and full-time positions.
            If you have a project in mind or just want to say hello, feel free
            to reach out.
          </p>
          <a
            href="mailto:hello@example.com"
            className="inline-block px-8 py-3 bg-accent text-white rounded-lg hover:bg-accent-light transition-colors font-medium"
          >
            hello@example.com
          </a>
        </motion.div>
      </div>
    </section>
  );
}
