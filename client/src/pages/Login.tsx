import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Mail, Phone, Eye, EyeOff, ArrowLeft, CheckCircle2 } from "lucide-react";
import { SiFacebook, SiGoogle } from "react-icons/si";

// ── Schemas ──────────────────────────────────────────────────────────────────

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, {
  message: "Passwords do not match",
  path: ["confirm"],
});

const phoneSchema = z.object({
  phone: z.string().min(7, "Enter a valid phone number"),
});

const otpSchema = z.object({
  otp: z.string().length(6, "Enter the 6-digit code"),
  name: z.string().min(2, "Name is required for new accounts").optional(),
});

// ── Social buttons ────────────────────────────────────────────────────────────

function SocialButtons() {
  const hasGoogle = true; // always show; backend redirects if not configured
  const hasFacebook = true;

  return (
    <div className="space-y-3">
      {hasGoogle && (
        <a href="/api/auth/google" className="block">
          <Button
            type="button"
            variant="outline"
            className="w-full gap-3 border-border hover:bg-muted"
            data-testid="button-google-login"
          >
            <SiGoogle className="w-4 h-4 text-red-500" />
            Continue with Google
          </Button>
        </a>
      )}
      {hasFacebook && (
        <a href="/api/auth/facebook" className="block">
          <Button
            type="button"
            variant="outline"
            className="w-full gap-3 border-border hover:bg-muted"
            data-testid="button-facebook-login"
          >
            <SiFacebook className="w-4 h-4 text-blue-600" />
            Continue with Facebook
          </Button>
        </a>
      )}
    </div>
  );
}

// ── Email / Password tab ──────────────────────────────────────────────────────

function EmailTab() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPw, setShowPw] = useState(false);
  const { login, register } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirm: "" },
  });

  const handleLogin = loginForm.handleSubmit(async (data) => {
    try {
      await login.mutateAsync(data);
      navigate("/");
    } catch (err: any) {
      toast({ title: "Login failed", description: err.message, variant: "destructive" });
    }
  });

  const handleRegister = registerForm.handleSubmit(async ({ name, email, password }) => {
    try {
      await register.mutateAsync({ name, email, password });
      navigate("/");
    } catch (err: any) {
      toast({ title: "Registration failed", description: err.message, variant: "destructive" });
    }
  });

  if (mode === "login") {
    return (
      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            data-testid="input-login-email"
            {...loginForm.register("email")}
          />
          {loginForm.formState.errors.email && (
            <p className="text-xs text-destructive">{loginForm.formState.errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="login-password">Password</Label>
          <div className="relative">
            <Input
              id="login-password"
              type={showPw ? "text" : "password"}
              placeholder="••••••••"
              data-testid="input-login-password"
              {...loginForm.register("password")}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              onClick={() => setShowPw(!showPw)}
              data-testid="button-toggle-password"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {loginForm.formState.errors.password && (
            <p className="text-xs text-destructive">{loginForm.formState.errors.password.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          disabled={login.isPending}
          data-testid="button-login-submit"
        >
          {login.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Sign In
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <button
            type="button"
            className="text-primary underline underline-offset-2"
            onClick={() => setMode("register")}
            data-testid="link-go-register"
          >
            Create one
          </button>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={handleRegister} className="space-y-4">
      <button
        type="button"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        onClick={() => setMode("login")}
        data-testid="link-go-login"
      >
        <ArrowLeft className="w-3 h-3" /> Back to sign in
      </button>

      <div className="space-y-2">
        <Label htmlFor="reg-name">Full Name</Label>
        <Input
          id="reg-name"
          placeholder="Jane Doe"
          data-testid="input-register-name"
          {...registerForm.register("name")}
        />
        {registerForm.formState.errors.name && (
          <p className="text-xs text-destructive">{registerForm.formState.errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="reg-email">Email</Label>
        <Input
          id="reg-email"
          type="email"
          placeholder="you@example.com"
          data-testid="input-register-email"
          {...registerForm.register("email")}
        />
        {registerForm.formState.errors.email && (
          <p className="text-xs text-destructive">{registerForm.formState.errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="reg-password">Password</Label>
        <div className="relative">
          <Input
            id="reg-password"
            type={showPw ? "text" : "password"}
            placeholder="Min 8 characters"
            data-testid="input-register-password"
            {...registerForm.register("password")}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            onClick={() => setShowPw(!showPw)}
          >
            {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {registerForm.formState.errors.password && (
          <p className="text-xs text-destructive">{registerForm.formState.errors.password.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="reg-confirm">Confirm Password</Label>
        <Input
          id="reg-confirm"
          type="password"
          placeholder="••••••••"
          data-testid="input-register-confirm"
          {...registerForm.register("confirm")}
        />
        {registerForm.formState.errors.confirm && (
          <p className="text-xs text-destructive">{registerForm.formState.errors.confirm.message}</p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
        disabled={register.isPending}
        data-testid="button-register-submit"
      >
        {register.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        Create Account
      </Button>
    </form>
  );
}

// ── Phone OTP tab ─────────────────────────────────────────────────────────────

function PhoneTab() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const { sendOtp, verifyOtp } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const phoneForm = useForm<z.infer<typeof phoneSchema>>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });

  const otpForm = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "", name: "" },
  });

  const handleSendOtp = phoneForm.handleSubmit(async (data) => {
    try {
      const result = await sendOtp.mutateAsync(data.phone);
      setPhone(data.phone);
      setStep("otp");
      if (result.otp) {
        setDevOtp(result.otp); // dev mode: show code
      }
      toast({ title: "Code sent", description: "Check your messages for the verification code." });
    } catch (err: any) {
      toast({ title: "Failed to send code", description: err.message, variant: "destructive" });
    }
  });

  const handleVerifyOtp = otpForm.handleSubmit(async (data) => {
    try {
      await verifyOtp.mutateAsync({ phone, otp: data.otp, name: data.name });
      navigate("/");
    } catch (err: any) {
      toast({ title: "Verification failed", description: err.message, variant: "destructive" });
    }
  });

  if (step === "phone") {
    return (
      <form onSubmit={handleSendOtp} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="phone-input">Phone Number</Label>
          <Input
            id="phone-input"
            type="tel"
            placeholder="+1 555 000 0000"
            data-testid="input-phone"
            {...phoneForm.register("phone")}
          />
          {phoneForm.formState.errors.phone && (
            <p className="text-xs text-destructive">{phoneForm.formState.errors.phone.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          disabled={sendOtp.isPending}
          data-testid="button-send-otp"
        >
          {sendOtp.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Send Verification Code
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleVerifyOtp} className="space-y-4">
      <button
        type="button"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        onClick={() => { setStep("phone"); setDevOtp(null); }}
        data-testid="button-back-phone"
      >
        <ArrowLeft className="w-3 h-3" /> Change number
      </button>

      <p className="text-sm text-muted-foreground">
        Code sent to <span className="text-foreground font-medium">{phone}</span>
      </p>

      {devOtp && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-sm">
          <CheckCircle2 className="w-4 h-4 text-yellow-500 shrink-0" />
          <span>Dev mode — your code is: <strong className="font-mono">{devOtp}</strong></span>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="otp-input">6-Digit Code</Label>
        <Input
          id="otp-input"
          type="text"
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
          className="tracking-[0.5em] text-center font-mono text-lg"
          data-testid="input-otp"
          {...otpForm.register("otp")}
        />
        {otpForm.formState.errors.otp && (
          <p className="text-xs text-destructive">{otpForm.formState.errors.otp.message}</p>
        )}
      </div>

      {isNewUser && (
        <div className="space-y-2">
          <Label htmlFor="otp-name">Your Name</Label>
          <Input
            id="otp-name"
            placeholder="Jane Doe"
            data-testid="input-otp-name"
            {...otpForm.register("name")}
          />
        </div>
      )}

      <button
        type="button"
        className="text-xs text-muted-foreground underline underline-offset-2"
        onClick={() => setIsNewUser(!isNewUser)}
      >
        {isNewUser ? "I already have an account" : "New user? Add your name"}
      </button>

      <Button
        type="submit"
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
        disabled={verifyOtp.isPending}
        data-testid="button-verify-otp"
      >
        {verifyOtp.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        Verify & Sign In
      </Button>

      <Button
        type="button"
        variant="ghost"
        className="w-full text-sm text-muted-foreground"
        onClick={handleSendOtp}
        disabled={sendOtp.isPending}
        data-testid="button-resend-otp"
      >
        Resend code
      </Button>
    </form>
  );
}

// ── Main Login Page ───────────────────────────────────────────────────────────

export default function Login() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <span className="text-3xl">💰</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">ExpenseTracker</h1>
          <p className="text-muted-foreground mt-1">Manage your finances with ease</p>
        </div>

        <Card className="border-border shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Welcome</CardTitle>
            <CardDescription>Sign in to your account or create a new one</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Social */}
            <SocialButtons />

            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">or continue with</span>
              <Separator className="flex-1" />
            </div>

            {/* Email / Phone tabs */}
            <Tabs defaultValue="email">
              <TabsList className="w-full">
                <TabsTrigger value="email" className="flex-1 gap-2" data-testid="tab-email">
                  <Mail className="w-4 h-4" /> Email
                </TabsTrigger>
                <TabsTrigger value="phone" className="flex-1 gap-2" data-testid="tab-phone">
                  <Phone className="w-4 h-4" /> Phone
                </TabsTrigger>
              </TabsList>

              <TabsContent value="email" className="mt-4">
                <EmailTab />
              </TabsContent>

              <TabsContent value="phone" className="mt-4">
                <PhoneTab />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
