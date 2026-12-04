import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { ExternalLink, Lock, LogIn, RefreshCw, Send, Shield, User } from 'lucide-react-native';
import { z } from 'zod';
import {
  AppModal,
  Button,
  Card,
  Checkbox,
  ErrorState,
  Input,
  PasswordInput,
  RadioGroup,
  StatusBadge,
  useToast,
} from '../../../components/ui';
import { colors } from '../../../theme/tokens';
import type { ApiError, SelectOption } from '../../../types/common';
import { getHomeRouteForRole } from '../permissions/rbac';
import { authService } from '../services/auth.service';
import { useAuth } from '../session/AuthProvider';
import type { CaptchaData, ProjectType } from '../types/auth.types';

const PROJECT_TYPE_OPTIONS: Array<SelectOption<ProjectType>> = [
  { label: 'Industry/Business', value: 1 },
  { label: 'Housing & Real Estate', value: 2 },
  { label: 'Startup', value: 3 },
];

const loginSchema = z.object({
  userName: z.string().trim().min(1, 'Email or Username is required'),
  password: z.string().min(1, 'Password or OTP is required'),
  captchaCode: z.string().trim().min(1, 'Captcha is required'),
});

export function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [captcha, setCaptcha] = useState<CaptchaData | null>(null);
  const [captchaLoading, setCaptchaLoading] = useState(false);

  const [showOtpOption, setShowOtpOption] = useState(false);
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);

  const [showProjectType, setShowProjectType] = useState(true);
  const [projectType, setProjectType] = useState<ProjectType>(1);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<{
    userName?: string;
    password?: string;
    captchaCode?: string;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const res = await authService.getCaptcha();
      setCaptcha(res.data);
      setCaptchaCode('');
    } catch {
      // Keep existing state
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setInterval(() => {
      setOtpCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  const handleUsernameBlur = async () => {
    const trimmed = userName.trim();
    if (!trimmed) return;
    try {
      const res = await authService.checkUser(trimmed);
      if (res.success && res.data) {
        if (!res.data.exists) {
          setShowOtpOption(false);
          setIsOtpMode(false);
          setShowProjectType(true);
          return;
        }
        setShowOtpOption(res.data.showOtpOption);
        if (!res.data.showOtpOption) setIsOtpMode(false);
        setShowProjectType(res.data.showProjectType);
        if (res.data.logintype && [1, 2, 3].includes(res.data.logintype)) {
          setProjectType(res.data.logintype as ProjectType);
        }
      }
    } catch {
      // Non-blocking check
    }
  };

  const handleGenerateOtp = async () => {
    const trimmed = userName.trim();
    if (!trimmed) {
      setFieldErrors((p) => ({ ...p, userName: 'Email or Username is required' }));
      return;
    }
    setOtpSending(true);
    setServerError(null);
    try {
      const res = await authService.sendOtp(trimmed);
      setOtpCooldown(60);
      showToast({
        type: 'success',
        title: 'OTP Sent',
        description: res.message || `OTP sent to ${res.data.maskedMobile}`,
      });
    } catch (err) {
      const apiErr = err as ApiError;
      setServerError(apiErr?.message || 'Unable to send OTP.');
    } finally {
      setOtpSending(false);
    }
  };

  const handleSubmit = async () => {
    setServerError(null);
    const parsed = loginSchema.safeParse({ userName, password, captchaCode });
    if (!parsed.success) {
      const nextErrors: { userName?: string; password?: string; captchaCode?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'userName') nextErrors.userName = issue.message;
        if (issue.path[0] === 'password') {
          nextErrors.password = isOtpMode ? 'OTP is required' : 'Password is required';
        }
        if (issue.path[0] === 'captchaCode') nextErrors.captchaCode = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    if (!captcha?.captchaId) {
      setServerError('Captcha not loaded. Please refresh captcha.');
      await loadCaptcha();
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const authenticatedUser = await login(
        {
          userName: parsed.data.userName,
          password: parsed.data.password,
          captchaId: captcha.captchaId,
          captchaCode: parsed.data.captchaCode,
          logintype: projectType,
          isotp: isOtpMode,
        },
        rememberMe
      );
      showToast({
        type: 'success',
        title: 'Signed in',
        description: `Welcome, ${authenticatedUser.firstname || authenticatedUser.username}`,
      });
      router.replace(
        getHomeRouteForRole(authenticatedUser) as '/super-admin' | '/profile' | '/unauthorized'
      );
    } catch (err) {
      const apiErr = err as ApiError;
      setServerError(apiErr?.message || 'Unable to sign in. Please verify your credentials.');
      await loadCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-center items-center px-4 py-8"
          keyboardShouldPersistTaps="handled"
        >
          <View className="w-full max-w-md gap-6">
            <View className="items-center gap-2.5">
              <View className="w-14 h-14 rounded-xl bg-primary items-center justify-center">
                <Shield size={28} color="#FFFFFF" />
              </View>
              <Text className="font-bold text-2xl text-ink text-center">
                FastTrack Punjab
              </Text>
              <Text className="font-sans text-sm text-muted text-center">
                Government Industrial Approval & Clearance Portal
              </Text>
            </View>

            <Card title="Login" subtitle="Enter your official portal credentials">
              <View className="gap-4">
                {serverError ? <ErrorState title="Sign in failed" message={serverError} /> : null}

                <Input
                  label="Email or Username"
                  required
                  value={userName}
                  onChangeText={(text) => {
                    setUserName(text);
                    if (fieldErrors.userName) setFieldErrors((p) => ({ ...p, userName: undefined }));
                  }}
                  onBlur={handleUsernameBlur}
                  placeholder="Enter Email or Username"
                  autoCapitalize="none"
                  autoCorrect={false}
                  error={fieldErrors.userName}
                  leftIcon={<User size={18} color={colors.mutedText} />}
                />

                {showOtpOption ? (
                  <View className="flex-row items-center justify-between rounded-lg border border-primary-border bg-primary-soft px-3 py-2">
                    <View className="flex-row items-center gap-2">
                      <Switch
                        value={isOtpMode}
                        onValueChange={(val) => {
                          setIsOtpMode(val);
                          setPassword('');
                          setFieldErrors((p) => ({ ...p, password: undefined }));
                        }}
                        trackColor={{ false: '#CBD5E1', true: colors.primary.DEFAULT }}
                      />
                      <Text className="font-medium text-xs text-ink">Login with OTP</Text>
                      <StatusBadge label="Recommended" variant="warning" />
                    </View>

                    {isOtpMode ? (
                      <Pressable
                        onPress={handleGenerateOtp}
                        disabled={otpSending || otpCooldown > 0}
                        className="flex-row items-center gap-1"
                      >
                        <Send size={13} color={colors.primary.DEFAULT} />
                        <Text className="font-semibold text-xs text-primary">
                          {otpCooldown > 0 ? `Resend (${otpCooldown}s)` : 'Generate OTP'}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}

                {isOtpMode ? (
                  <Input
                    label="OTP"
                    required
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                    }}
                    placeholder="Enter 4-digit OTP"
                    keyboardType="number-pad"
                    maxLength={4}
                    error={fieldErrors.password}
                    leftIcon={<Lock size={18} color={colors.mutedText} />}
                  />
                ) : (
                  <PasswordInput
                    label="Password"
                    required
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                    }}
                    placeholder="Enter Password"
                    error={fieldErrors.password}
                    leftIcon={<Lock size={18} color={colors.mutedText} />}
                  />
                )}

                <View className="gap-1.5">
                  <Text className="font-medium text-sm text-ink">
                    Captcha <Text className="text-danger">*</Text>
                  </Text>
                  <View className="flex-row items-center gap-2">
                    <View className="flex-1">
                      <Input
                        value={captchaCode}
                        onChangeText={(text) => {
                          setCaptchaCode(text);
                          if (fieldErrors.captchaCode) {
                            setFieldErrors((p) => ({ ...p, captchaCode: undefined }));
                          }
                        }}
                        placeholder="Enter Captcha"
                        autoCapitalize="none"
                        autoCorrect={false}
                        maxLength={5}
                        error={fieldErrors.captchaCode}
                      />
                    </View>
                    <View className="h-[46px] w-[140px] rounded-md overflow-hidden border border-border bg-[#164FA3] items-center justify-center">
                      {captcha ? (
                        Platform.OS === 'web' ? (
                          <Image
                            source={{ uri: captcha.svgDataUri }}
                            style={{ width: 140, height: 42 }}
                            resizeMode="contain"
                          />
                        ) : (
                          <SvgXml xml={captcha.svg} width={140} height={42} />
                        )
                      ) : (
                        <Text className="font-sans text-xs text-white">
                          {captchaLoading ? 'Loading...' : 'No Captcha'}
                        </Text>
                      )}
                    </View>
                    <Pressable
                      accessibilityLabel="Refresh captcha"
                      onPress={loadCaptcha}
                      disabled={captchaLoading}
                      className="h-[46px] w-[44px] rounded-md border border-border bg-surface items-center justify-center active:opacity-70"
                    >
                      <RefreshCw size={18} color={colors.text} />
                    </Pressable>
                  </View>
                </View>

                {showProjectType ? (
                  <RadioGroup
                    label="Project Type *"
                    horizontal
                    value={projectType}
                    options={PROJECT_TYPE_OPTIONS}
                    onChange={setProjectType}
                  />
                ) : null}

                <Checkbox
                  label="Keep me signed in on this device"
                  checked={rememberMe}
                  onChange={setRememberMe}
                />

                <Button
                  title="Login"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={submitting}
                  rightIcon={<LogIn size={16} color="#FFFFFF" />}
                  onPress={handleSubmit}
                />

                <Pressable
                  onPress={() =>
                    showToast({
                      type: 'info',
                      title: 'Login with Startup India',
                      description: 'Startup India OAuth SSO is available on the web portal.',
                    })
                  }
                  className="min-h-[46px] rounded-md bg-[#F5C52C] items-center justify-center flex-row gap-2 px-4 active:opacity-85"
                >
                  <Text className="font-semibold text-sm text-ink">Login with Startup India</Text>
                  <LogIn size={16} color={colors.text} />
                </Pressable>

                <Pressable
                  onPress={() =>
                    showToast({
                      type: 'info',
                      title: 'Login with Parichay',
                      description: 'Jan Parichay SSO integration is scheduled with NIC OAuth.',
                    })
                  }
                  className="min-h-[46px] rounded-md bg-[#0D8BFF] items-center justify-center flex-row gap-2 px-4 active:opacity-85"
                >
                  <Text className="font-semibold text-sm text-white">Login with Parichay</Text>
                  <LogIn size={16} color="#FFFFFF" />
                </Pressable>

                <View className="items-center gap-2 pt-2">
                  <Pressable onPress={() => setForgotModalOpen(true)}>
                    <Text className="font-medium text-sm text-primary">Forgot Password?</Text>
                  </Pressable>
                  <View className="flex-row items-center gap-1">
                    <Text className="font-sans text-sm text-ink">Do not have an account?</Text>
                    <Pressable
                      onPress={() =>
                        showToast({
                          type: 'info',
                          title: 'Investor Signup',
                          description: 'Investor self-registration will be enabled in Phase 08.',
                        })
                      }
                    >
                      <Text className="font-semibold text-sm text-primary">Signup</Text>
                    </Pressable>
                  </View>
                </View>

                <View className="pt-1 border-t border-border">
                  <Text className="font-sans text-xs text-muted text-center leading-4">
                    The{' '}
                    <Text
                      className="text-primary underline"
                      onPress={() => Linking.openURL('https://www.nsws.gov.in')}
                    >
                      National Single Window System
                    </Text>{' '}
                    <ExternalLink size={11} color={colors.primary.DEFAULT} /> has access to over
                    100 Central level approvals and State Single Window Systems of 14 States/UTs with
                    one user id and password.
                  </Text>
                </View>
              </View>
            </Card>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <AppModal
        visible={forgotModalOpen}
        title="Forgot Password"
        onClose={() => setForgotModalOpen(false)}
        footer={
          <Button title="Close" variant="outline" size="sm" onPress={() => setForgotModalOpen(false)} />
        }
      >
        <Text className="font-sans text-sm text-ink leading-5">
          Please contact your Department Administrator or Super Admin to reset your official portal
          password, or use the "Forgot Password" workflow on the FastTrack Punjab web portal.
        </Text>
      </AppModal>
    </SafeAreaView>
  );
}
