export function ContactForm() {
  return (
    <div className="flex-1 bg-white rounded-[2rem] p-8 shadow-xl shadow-navy/5 border border-surface relative">
      <h2 className="text-2xl font-display font-bold text-navy mb-6">Send a Message</h2>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          alert("Message sent successfully! We will get back to you soon.");
        }}
      >
        <div>
          <label className="block text-sm font-semibold text-navy mb-2">Full Name</label>
          <input
            type="text"
            required
            placeholder="First and Last Name"
            className="w-full h-12 px-4 rounded-xl bg-surface border-none focus:ring-2 focus:ring-navy transition-shadow"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-navy mb-2">Email Address</label>
          <input
            type="email"
            required
            placeholder="example@email.com"
            className="w-full h-12 px-4 rounded-xl bg-surface border-none focus:ring-2 focus:ring-navy transition-shadow"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-navy mb-2">Message</label>
          <textarea
            required
            placeholder="How can we help you?"
            rows={4}
            className="w-full p-4 rounded-xl bg-surface border-none focus:ring-2 focus:ring-navy transition-shadow resize-none"
          />
        </div>
        <button
          type="submit"
          className="w-full h-12 bg-navy text-white font-bold uppercase tracking-widest rounded-xl hover:bg-navy/90 hover:shadow-lg hover:shadow-navy/20 transition-all"
        >
          Send Message
        </button>
      </form>
    </div>
  );
}
