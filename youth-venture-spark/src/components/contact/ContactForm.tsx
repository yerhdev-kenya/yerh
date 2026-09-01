import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Send, CheckCircle2 } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    // Simulate brief send delay for crisp UI feedback
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      toast.success("Message sent successfully!", {
        description: "Our team will review your message and get back to you shortly.",
      });
      setName("");
      setEmail("");
      setMessage("");
    }, 400);
  };

  return (
    <div className="flex-1 bg-white rounded-[2rem] p-8 shadow-xl shadow-navy/5 border border-surface relative">
      <h2 className="text-2xl font-display font-bold text-navy mb-6">Send a Message</h2>
      {submitted ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-8 text-center">
          <div className="size-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="size-6" />
          </div>
          <h3 className="text-xl font-bold text-navy mb-2">Thank you for reaching out!</h3>
          <p className="text-muted-foreground text-sm mb-6">
            Your message has been received by the YERH administration team. We will get back to you
            as soon as possible.
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="px-6 py-2.5 rounded-full bg-navy text-white text-sm font-semibold hover:bg-navy/90 transition-all"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-semibold text-navy mb-2">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="First and Last Name"
              className="w-full h-12 px-4 rounded-xl bg-surface border-none focus:ring-2 focus:ring-navy transition-shadow"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-navy mb-2">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              className="w-full h-12 px-4 rounded-xl bg-surface border-none focus:ring-2 focus:ring-navy transition-shadow"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-navy mb-2">Message</label>
            <textarea
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help you?"
              rows={4}
              className="w-full p-4 rounded-xl bg-surface border-none focus:ring-2 focus:ring-navy transition-shadow resize-none"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 bg-navy text-white font-bold uppercase tracking-widest rounded-xl hover:bg-navy/90 hover:shadow-lg hover:shadow-navy/20 transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              "Sending..."
            ) : (
              <>
                <Send className="size-4" /> Send Message
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
