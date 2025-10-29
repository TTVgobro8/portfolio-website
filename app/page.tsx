 'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function Home() {
  // Handle form submit and send data to the server-side API which will
  // send the email automatically. Requires SMTP env vars to be set on the server
  // (see .env.local.example).
  const [status, setStatus] = React.useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg(null);
    try {
  const formEl = e.currentTarget as HTMLFormElement;
  const form = new FormData(formEl);
  const email = form.get('email')?.toString() ?? '';
  const item = form.get('item')?.toString() ?? '';
  const budget = form.get('budget')?.toString() ?? '';

      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, item, budget }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setErrorMsg(json?.error || 'Failed to send request');
        setStatus('error');
        return;
      }

      setStatus('sent');
      // reset form (use saved reference to avoid event pooling/null)
      try {
        formEl.reset();
      } catch (err) {
        // ignore if reset fails
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unknown error');
      setStatus('error');
    }
  };
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed w-full p-6 flex justify-end bg-transparent z-50">
        <div className="space-x-8">
          <a href="#" className="text-white hover:text-purple-400 transition-colors">Home</a>
          <a href="#about" className="text-white hover:text-purple-400 transition-colors">About</a>
          <a href="#projects" className="text-white hover:text-purple-400 transition-colors">Projects</a>
          <a href="#contact" className="text-white hover:text-purple-400 transition-colors">Contact</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="h-screen flex items-center justify-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-6xl font-bold"
        >
          Hello, I'm <span className="text-purple-400">Thomas</span>
        </motion.h1>
      </section>

      {/* About Section */}
      <section id="about" className="min-h-screen py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-8 text-center">About Me</h2>
            <p className="text-lg text-gray-300 leading-relaxed mb-12">
              I am a skilled experienced Java Engineer with experience of more than 3 years in the market. 
              I have been providing scaling solutions for about 5 years for Minecraft networks, 
              as well as helping and knowing that there is always room for improvements.
            </p>
            
            <h3 className="text-2xl font-bold mb-6">Skills</h3>
            <div className="flex flex-wrap gap-4">
              <span className="skill-tag">Java</span>
              <span className="skill-tag">Python</span>
              <span className="skill-tag">Script</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="min-h-screen py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-8 text-center">Projects</h2>
            <p className="text-center text-lg text-gray-300">NDA's RIGHT NOW SO NO PROJECTS AVALIBLE</p>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="min-h-screen py-20 px-4 bg-black/30">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-8 text-center">Contact</h2>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium">Email:</label>
                <input
                  name="email"
                  type="email"
                  id="email"
                  required
                  className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  placeholder="your.email@example.com"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="item" className="block text-sm font-medium">What you want to buy:</label>
                <input
                  name="item"
                  id="item"
                  required
                  className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  placeholder="Describe the product or service you want to buy"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="budget" className="block text-sm font-medium">What is your budget</label>
                <input
                  name="budget"
                  id="budget"
                  required
                  className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  placeholder="Your budget for this project"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-6 rounded-lg bg-purple-600 hover:bg-purple-700 transition-colors text-white font-medium"
              >
                {status === 'sending' ? 'Sending…' : 'Submit Request'}
              </button>
            </form>

            {status === 'sent' && (
              <p className="mt-4 text-sm text-green-400">Request sent — I will get back to you soon.</p>
            )}

            {status === 'error' && (
              <p className="mt-4 text-sm text-red-400">Error sending request: {errorMsg}</p>
            )}

            <p className="mt-4 text-sm text-gray-400">(Requests are delivered automatically to thomaslauber12@gmail.com)</p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}