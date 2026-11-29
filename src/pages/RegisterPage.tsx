import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Lock,
  GraduationCap,
  Calendar,
  Sparkles,
  ShieldCheck,
  Building2,
  FileText,
  AlertCircle,
  CheckCircle2,
  Upload,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/apiClient';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Age & Education Classification
  const [age, setAge] = useState<number>(14);
  const [highestEducation, setHighestEducation] = useState<string>('SECONDARY_6_12');

  // Disability Classification
  const [disabilityCategory, setDisabilityCategory] = useState<string>('BLIND');

  // Credibility details (Optional)
  const [govtId, setGovtId] = useState('');
  const [institution, setInstitution] = useState('');

  // Gemini AI Certificate Auto-Verification
  const [certFileName, setCertFileName] = useState('');
  const [certPreviewUrl, setCertPreviewUrl] = useState<string | null>(null);
  const [certBase64, setCertBase64] = useState('');
  const [certMimeType, setCertMimeType] = useState('');
  const [verifyingCert, setVerifyingCert] = useState(false);
  const [certResult, setCertResult] = useState<{
    verified: boolean;
    reason: string;
    extractedGovtId?: string;
  } | null>(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);
  const [finalVerificationStatus, setFinalVerificationStatus] = useState<string>('PENDING_VERIFICATION');

  const runGeminiCertificateCheck = async (base64: string, mimeType: string) => {
    setVerifyingCert(true);
    setCertResult(null);
    try {
      const res = await api.verifyCertificate({
        name: name.trim() || 'Student',
        disabilityCategory,
        govtId: govtId.trim() || undefined,
        certificateBase64: base64,
        certificateMimeType: mimeType,
      });
      setCertResult({
        verified: res.verified,
        reason: res.reason,
        extractedGovtId: res.extractedGovtId,
      });
      if (!govtId.trim() && res.extractedGovtId) {
        setGovtId(res.extractedGovtId);
      }
    } catch {
      setCertResult({
        verified: false,
        reason: 'Could not scan right now — your certificate will still be reviewed by an Admin after signup.',
      });
    } finally {
      setVerifyingCert(false);
    }
  };

  const handleCertificateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Certificate file must be under 4 MB.');
      return;
    }
    setError('');
    setCertFileName(file.name);
    setCertMimeType(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setCertBase64(dataUrl);
      setCertPreviewUrl(file.type.startsWith('image/') ? dataUrl : null);
      if (name.trim()) {
        runGeminiCertificateCheck(dataUrl, file.type || 'image/jpeg');
      } else {
        setCertResult(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const clearCertificate = () => {
    setCertFileName('');
    setCertPreviewUrl(null);
    setCertBase64('');
    setCertMimeType('');
    setCertResult(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (!age || age < 4 || age > 100) {
      setError('Please provide a valid age between 4 and 100.');
      return;
    }

    setLoading(true);
    try {
      const authRes = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        password,
        age: Number(age),
        highestEducation,
        disabilityCategory,
        govtId: govtId.trim() || undefined,
        institution: institution.trim() || undefined,
        role: 'student',
        certificateBase64: certBase64 || undefined,
        certificateMimeType: certMimeType || undefined,
      });

      setFinalVerificationStatus(authRes.user?.verificationStatus || 'PENDING_VERIFICATION');
      setRegisteredSuccess(true);
      setTimeout(() => {
        navigate('/student/dashboard');
      }, 2200);
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please check your information.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center bg-background">
      <div className="w-full max-w-2xl space-y-8 animate-fade-in">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <Link
            to="/"
            className="inline-block hover:opacity-90 transition-opacity"
            aria-label="Beyond Limits — Home"
          >
            <BrandLogo size="lg" variant="purple" subtitle="Accessible Education for All" />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            Create Your Student Account
          </h1>
          <p className="text-text-light text-sm max-w-md mx-auto">
            Classify your educational needs and accessibility preferences so the app can tailor courses and assistive tools specifically for you.
          </p>
        </div>

        {/* Success Banner */}
        {registeredSuccess ? (
          <div className="card p-8 border-2 border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300 mx-auto flex items-center justify-center shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-emerald-900 dark:text-emerald-200">
              {finalVerificationStatus === 'VERIFIED'
                ? 'Account Created & Instantly Verified! 🎉'
                : 'Account Created Successfully!'}
            </h2>
            <p className="text-sm text-emerald-800 dark:text-emerald-300 max-w-lg mx-auto leading-relaxed">
              Welcome, <strong>{name}</strong>! Your account has been registered with status{' '}
              <span className="font-bold underline">
                {finalVerificationStatus === 'VERIFIED'
                  ? 'Verified Divyangjan (Auto-Verified by Gemini AI)'
                  : 'Pending Admin Verification'}
              </span>
              . Your personalized learning dashboard and courses are being prepared...
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 pt-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Redirecting to your student dashboard...</span>
            </div>
          </div>
        ) : (
          /* Registration Form Card */
          <div className="card p-6 sm:p-8 bg-card border-2 border-border shadow-xl rounded-3xl space-y-6">
            {error && (
              <div
                className="p-4 bg-red-50 dark:bg-red-950/50 border-2 border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 rounded-2xl text-sm flex items-start gap-3"
                role="alert"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* SECTION 1: PERSONAL IDENTITY */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-border">
                  <User className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <h2 className="text-sm font-bold text-text uppercase tracking-wider">
                    1. Personal & Contact Details
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-name" className="label text-xs font-bold flex items-center gap-1.5 text-text mb-1.5">
                      <User className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>Full Legal Name</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      className="input h-11 w-full"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Rivera"
                      required
                      aria-required="true"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="label text-xs font-bold flex items-center gap-1.5 text-text mb-1.5">
                      <Mail className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>Email Address (Login ID)</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      className="input h-11 w-full"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      aria-required="true"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-phone" className="label text-xs font-bold flex items-center gap-1.5 text-text mb-1.5">
                      <Phone className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>Phone / WhatsApp Number</span>
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      className="input h-11 w-full"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-password" className="label text-xs font-bold flex items-center gap-1.5 text-text mb-1.5">
                      <Lock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>Password (min. 6 characters)</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        className="input h-11 w-full"
                        style={{ paddingRight: '2.75rem' }}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a strong password"
                        required
                        aria-required="true"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text cursor-pointer p-1"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: AGE & EDUCATION CLASSIFICATION */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2 pb-2 border-b border-border">
                  <GraduationCap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <h2 className="text-sm font-bold text-text uppercase tracking-wider">
                    2. Age & Highest Education Tier (For Course Recommendations)
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-age" className="label text-xs font-bold flex items-center gap-1.5 text-text mb-1.5">
                      <Calendar className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>Learner Age (Years)</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="reg-age"
                      type="number"
                      min="4"
                      max="100"
                      className="input h-11 w-full"
                      value={age}
                      onChange={(e) => setAge(parseInt(e.target.value) || 0)}
                      required
                      aria-required="true"
                    />
                    <p className="text-[11px] text-text-muted mt-1">
                      Courses and difficulty pacing will automatically align with your age.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="reg-education" className="label text-xs font-bold flex items-center gap-1.5 text-text mb-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>Highest Education Completed / Current</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="reg-education"
                      className="input h-11 w-full cursor-pointer font-semibold"
                      value={highestEducation}
                      onChange={(e) => setHighestEducation(e.target.value)}
                    >
                      <option value="PRIMARY_1_5">Classes 1–5 (Primary School, Ages 5–10)</option>
                      <option value="SECONDARY_6_12">Classes 6–12 (Middle & High School, Ages 11–17)</option>
                      <option value="UNDERGRADUATE_UG">Undergraduate (UG / College / Diploma, Ages 18–24)</option>
                      <option value="POSTGRADUATE_PG">Postgraduate (PG / Master's / Research, Ages 21+)</option>
                      <option value="LIFELONG_ADULT">Vocational & Lifelong Adult Learner</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 3: DISABILITY CLASSIFICATION */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2 pb-2 border-b border-border">
                  <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <h2 className="text-sm font-bold text-text uppercase tracking-wider">
                    3. Disability Classification (Auto-Enables Assistive Tools)
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      id: 'BLIND',
                      icon: '👁️',
                      title: 'Blind / Severe Visual Impairment',
                      desc: 'Auto-launches hands-free speech navigation on entry; full audio feedback',
                    },
                    {
                      id: 'LOW_VISION',
                      icon: '🔍',
                      title: 'Low Vision / Partially Sighted',
                      desc: 'Auto-applies large text, high contrast, and voice-assisted controls',
                    },
                    {
                      id: 'DEAF_HARD_OF_HEARING',
                      icon: '🦻',
                      title: 'Deaf / Hard of Hearing',
                      desc: 'Auto-enables 100% closed captions on all 22 videos and visual flash alerts',
                    },
                    {
                      id: 'LOCOMOTOR_MOTOR',
                      icon: '🦽',
                      title: 'Locomotor / Motor Impairment',
                      desc: 'Hands-free voice shortcuts, single-switch navigation, and large hit targets',
                    },
                    {
                      id: 'NEURODIVERGENT',
                      icon: '🧠',
                      title: 'Neurodivergent (Autism, ADHD, Dyslexia)',
                      desc: 'Auto-enables dyslexia-friendly typography, sensory calm mode, and bite-sized steps',
                    },
                    {
                      id: 'GENERAL',
                      icon: '🌟',
                      title: 'General Support / Accessible Learning',
                      desc: 'Standard inclusive pacing with all assistive options easily toggleable',
                    },
                  ].map((cat) => (
                    <label
                      key={cat.id}
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3.5 relative ${
                        disabilityCategory === cat.id
                          ? 'border-purple-600 bg-purple-50/80 dark:bg-purple-950/70 shadow-md ring-2 ring-purple-500/20'
                          : 'border-border bg-card hover:bg-surface hover:border-purple-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="disability-cat"
                        value={cat.id}
                        checked={disabilityCategory === cat.id}
                        onChange={() => setDisabilityCategory(cat.id)}
                        className="mt-1 text-purple-600 focus:ring-purple-500 cursor-pointer flex-shrink-0"
                      />
                      <div className="w-10 h-10 rounded-xl bg-purple-100/70 dark:bg-purple-900/50 border border-purple-200 dark:border-purple-800/60 flex items-center justify-center text-lg flex-shrink-0 shadow-xs select-none">
                        <span role="img" aria-hidden="true">
                          {cat.icon}
                        </span>
                      </div>
                      <div className="space-y-1 flex-1 min-w-0">
                        <span className="text-xs sm:text-sm font-extrabold text-text block leading-snug">
                          {cat.title}
                        </span>
                        <span className="text-[11px] text-text-light block leading-relaxed">
                          {cat.desc}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* SECTION 4: CREDENTIALS & GOVT ID (OPTIONAL) */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between pb-2 border-b border-border">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <h2 className="text-sm font-bold text-text uppercase tracking-wider">
                      4. Credibility & Institutional Details
                    </h2>
                  </div>
                  <span className="badge badge-purple text-[10px] font-bold px-2 py-0.5">
                    Optional at Signup
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-govtid" className="label text-xs font-bold flex items-center justify-between text-text mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                        <span>Govt UDID / Disability Cert No.</span>
                      </span>
                      <span className="text-[10px] text-text-muted font-normal">(Optional)</span>
                    </label>
                    <input
                      id="reg-govtid"
                      type="text"
                      className="input h-11 w-full"
                      value={govtId}
                      onChange={(e) => setGovtId(e.target.value)}
                      placeholder="e.g. DL-08-UDID-2025-XXXX"
                    />
                    <p className="text-[10px] text-text-muted mt-1">
                      Swavlamban UDID or hospital certificate number. Helps admin verify your profile faster.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="reg-institution" className="label text-xs font-bold flex items-center justify-between text-text mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                        <span>School, College, or Center</span>
                      </span>
                      <span className="text-[10px] text-text-muted font-normal">(Optional)</span>
                    </label>
                    <input
                      id="reg-institution"
                      type="text"
                      className="input h-11 w-full"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="e.g. Delhi Inclusive School"
                    />
                    <p className="text-[10px] text-text-muted mt-1">
                      Your current learning center or &ldquo;Independent Learner&rdquo;.
                    </p>
                  </div>
                </div>

                {/* Automated Gemini AI Certificate Upload Box */}
                <div className="p-4 rounded-2xl border-2 border-dashed border-purple-400/70 bg-purple-50/50 dark:bg-purple-950/30 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-300" />
                      <span className="text-xs font-extrabold text-text">
                        Instant AI Verification · Upload UDID Card or Disability Certificate
                      </span>
                    </div>
                    <span className="badge badge-amber text-[10px] font-black">
                      Gemini Vision
                    </span>
                  </div>

                  {!certFileName ? (
                    <label className="flex flex-col items-center justify-center py-4 px-3 rounded-xl bg-card border border-border hover:border-purple-500 transition-colors cursor-pointer text-center gap-1.5">
                      <Upload className="w-5 h-5 text-purple-600" />
                      <span className="text-xs font-bold text-text">
                        Click to upload UDID Card, Hospital Certificate, or School Letter
                      </span>
                      <span className="text-[11px] text-text-light">
                        JPG, PNG, WEBP, or PDF (max 4 MB) — auto-verifies your badge immediately!
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        onChange={handleCertificateUpload}
                        className="sr-only"
                      />
                    </label>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-card border border-border">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {certPreviewUrl ? (
                            <img
                              src={certPreviewUrl}
                              alt="Uploaded certificate preview"
                              className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center font-black text-xs shrink-0">
                              PDF
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-text truncate">{certFileName}</p>
                            <p className="text-[11px] text-text-light">
                              {verifyingCert ? 'Scanning with Gemini Vision...' : 'Ready for verification'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={verifyingCert}
                            onClick={() => runGeminiCertificateCheck(certBase64, certMimeType)}
                            className="btn btn-sm btn-primary text-xs"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{verifyingCert ? 'Checking...' : 'Verify Now'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={clearCertificate}
                            aria-label="Remove uploaded certificate"
                            className="p-1.5 rounded-lg hover:bg-rose-100 text-text-light hover:text-rose-700 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {certResult && (
                        <div
                          className={`p-3 rounded-xl border text-xs font-semibold flex items-start gap-2 ${
                            certResult.verified
                              ? 'bg-emerald-100 border-emerald-400 text-emerald-950'
                              : 'bg-amber-100 border-amber-400 text-amber-950'
                          }`}
                        >
                          {certResult.verified ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                          )}
                          <span>{certResult.reason}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary w-full h-12 text-sm sm:text-base font-bold shadow-lg shadow-purple-600/25 rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Creating and Calibrating Your Account...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Register & Create Tailored Account</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Existing Account Link */}
            <p className="text-center text-sm text-text-light pt-2">
              Already have an account?{' '}
              <Link to="/login" className="text-purple-600 dark:text-purple-400 font-bold hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
