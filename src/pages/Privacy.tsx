import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Privacy() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-4">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </Link>

      <h1 className="text-2xl font-black tracking-tight">Privacy Policy</h1>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Last updated: May 4, 2026</p>

      <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
        <section>
          <h2 className="text-base font-bold text-foreground mb-2">1. Information We Collect</h2>
          <p>We collect your email address and authentication data when you create an account. We also collect usage data such as bets tracked, settings preferences, and feature interactions to improve the Service.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">2. How We Use Your Information</h2>
          <p>Your information is used solely to provide and improve the Silent Edge service. We use your email for authentication and important service communications. Usage data helps us optimize our analytics and scoring systems.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">3. Data Storage</h2>
          <p>Your data is stored securely using Supabase infrastructure with row-level security policies. Payment processing is handled by Stripe — we never store your credit card information on our servers.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">4. Data Sharing</h2>
          <p>We do not sell, trade, or share your personal information with third parties except as necessary to provide the Service (e.g., Stripe for payment processing).</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">5. Data Deletion</h2>
          <p>You may request deletion of your account and associated data by contacting us at <a href="mailto:thebettingsystem24@gmail.com" className="text-primary hover:underline">thebettingsystem24@gmail.com</a>. Account deletion is permanent and cannot be undone.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">6. Contact</h2>
          <p>For privacy-related inquiries, contact us at <a href="mailto:thebettingsystem24@gmail.com" className="text-primary hover:underline">thebettingsystem24@gmail.com</a>.</p>
        </section>
      </div>

      <div className="pt-4 border-t border-border/50 text-center">
        <Link to="/terms" className="text-xs text-primary hover:underline">Terms of Service</Link>
      </div>
    </div>
  );
}
