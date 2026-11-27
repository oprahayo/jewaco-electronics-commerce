import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from '@/components/jewaco/Logo';


/**
 * FlashScreen — Jewaco branding splash screen
 * Shows on initial load, fades out after 2 seconds
 */
export default function FlashScreen() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    // Check if flash screen was already shown in this session
    const hasShown = sessionStorage.getItem('jewaco-flash-shown');
    if (hasShown) {
      setShow(false);
      return;
    }

    // Hide after 2 seconds
    const timer = setTimeout(() => {
      setShow(false);
      sessionStorage.setItem('jewaco-flash-shown', 'true');
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' as const }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-to-br from-primary via-blue-600 to-blue-700"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' as const }}
            className="flex flex-col items-center gap-4"
          >
            {/* Logo */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' as const }}
              className="flex items-center justify-center"
            >
              <Logo height={96} maxWidth={240} />
            </motion.div>

            {/* Brand name */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3, ease: 'easeOut' as const }}
              className="text-center"
            >
              <h1 className="text-[32px] font-black text-white tracking-tight">
                Jewaco Electronics
              </h1>
              <p className="text-[14px] text-white/80 font-medium mt-1">
                Your trusted electronics store
              </p>
            </motion.div>

            {/* Loading indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.6, ease: 'easeOut' as const }}
              className="flex gap-1.5 mt-4"
            >
              {[0, 1, 2].map(i => (
                <motion.div
                  key={i}
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: 'easeInOut' as const,
                  }}
                  className="w-2 h-2 bg-white rounded-full"
                />
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
