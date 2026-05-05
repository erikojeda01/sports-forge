import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Terms() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-4">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </Link>

      <h1 className="text-2xl font-black tracking-tight">Terms of Service</h1>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Last updated: May 4, 2026</p>

      <div className="space-y-5 text-sm text-muted-foreground leading-relaxed">
        <section>
          <h2 className="text-base font-bold text-foreground mb-2">1. Acceptance of Terms</h2>
          <p>By accessing or using Silent Edge ("the Service"), you agree to be bound by these Terms of Service. If you do not agree, do not use the Service.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">2. Service Description</h2>
          <p>Silent Edge provides sports analytics, edge detection, and betting intelligence tools. The Service is for informational and entertainment purposes only. We do not guarantee any specific outcomes, profits, or results from using our tools.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">3. No Refund Policy</h2>
          <p className="font-semibold text-foreground">All sales are final. Silent Edge does not offer refunds for any subscription plan — weekly, monthly, or annual — under any circumstances.</p>
          <p className="mt-2">By subscribing, you acknowledge and agree that you will not be entitled to a refund for any reason, including but not limited to: dissatisfaction with the Service, failure to use the Service during the subscription period, changes to the Service features, or cancellation of your subscription before the end of the billing period.</p>
          <p className="mt-2">If you cancel your subscription, you will retain access until the end of your current billing period, after which your access will be downgraded to the free tier.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">4. Not Financial Advice</h2>
          <p>Nothing provided by Silent Edge constitutes financial, investment, or gambling advice. All analytics, scores, picks, and edge calculations are algorithmic outputs based on publicly available odds data. You are solely responsible for your own betting decisions and any financial outcomes.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">5. Responsible Gambling</h2>
          <p>Silent Edge promotes responsible gambling. You must be of legal gambling age in your jurisdiction to use this Service. If you believe you may have a gambling problem, please visit the National Council on Problem Gambling at ncpgambling.org or call 1-800-522-4700.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">6. Account Responsibility</h2>
          <p>You are responsible for maintaining the security of your account credentials. You agree not to share your account with others. We reserve the right to terminate accounts that violate these terms or engage in abusive behavior.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">7. Intellectual Property</h2>
          <p>All content, algorithms, scoring systems, and analytics provided by Silent Edge are proprietary. You may not copy, reproduce, distribute, or reverse-engineer any part of the Service.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">8. Limitation of Liability</h2>
          <p>Silent Edge is provided "as is" without warranties of any kind. We are not liable for any losses, damages, or expenses arising from your use of the Service, including financial losses from betting decisions made using our tools.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">9. Changes to Terms</h2>
          <p>We reserve the right to modify these Terms at any time. Continued use of the Service after changes constitutes acceptance of the updated Terms.</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-foreground mb-2">10. Contact</h2>
          <p>For questions about these Terms, contact us at <a href="mailto:thebettingsystem24@gmail.com" className="text-primary hover:underline">thebettingsystem24@gmail.com</a>.</p>
        </section>
      </div>

      <div className="pt-4 border-t border-border/50 text-center">
        <Link to="/privacy" className="text-xs text-primary hover:underline">Privacy Policy</Link>
      </div>
    </div>
  );
}
