"use client";

import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  SigninFormSchema,
  TSigninFormSchema,
} from "@/modules/entities/schemas/auth";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { useState, useEffect, useCallback } from "react";
import { authClient } from "@/modules/client/auth/auth-client";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useServerAction } from "zsa-react";
import { signinAction } from "@/modules/server/presentation/actions/auth";
import { toast } from "sonner";
import { handleZSAError } from "@/modules/client/shared/error/handleZSAError";
import { Link } from "@/i18n/navigation";
import OauthButton from "./OauthButton";
import { Turnstile } from "../shared/Turnstile";
import { Checkbox } from "@/components/ui/checkbox";
import { LastUsedBadge } from "@/components/LastedUsedBadge";

function SigninTest() {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [lastMethod, setLastMethod] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | undefined>();
  const handleCaptchaToken = useCallback(
    (token: string) => setCaptchaToken(token),
    [],
  );
  const handleCaptchaExpire = useCallback(() => setCaptchaToken(undefined), []);

  useEffect(() => {
    (async () => {
      const lastLogin = authClient.getLastUsedLoginMethod();
      setLastMethod(lastLogin);
    })();
  }, []);

  const form = useForm<TSigninFormSchema>({
    resolver: zodResolver(SigninFormSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });
  const { isSubmitting } = form.formState;

  const { execute } = useServerAction(signinAction, {
    onSuccess: () => {
      toast.success("Signup successful");
    },
    onError: ({ err }) => {
      handleZSAError<TSigninFormSchema>({
        err,
        form,
        fallbackMessage: "Signup failed",
      });
    },
  });

  function handlePasswordVisibility() {
    setIsPasswordVisible((prev) => !prev);
  }

  async function handleSignin(values: TSigninFormSchema) {
    const searchParams = new URLSearchParams(window.location.search);

    const isOAuthFlow =
      searchParams.has("client_id") && searchParams.has("redirect_uri");

    await execute({
      payload: values,
      captchaToken,
      transportOptions: {
        shouldRedirect: isOAuthFlow ? true : undefined,
        url: isOAuthFlow
          ? `/api/auth/oauth2/authorize?${searchParams.toString()}`
          : undefined,
      },
    });
  }

  const queryString =
    typeof window !== "undefined" ? window.location.search : "";

  const forgetPasswordHref = (() => {
    if (typeof window === "undefined") return "/auth/forget-password";
    const sp = new URLSearchParams(window.location.search);
    if (sp.has("client_id") && sp.has("redirect_uri")) {
      const oauthUrl = `/api/auth/oauth2/authorize?${sp.toString()}`;
      return `/auth/forget-password?redirect=${encodeURIComponent(oauthUrl)}`;
    }
    return "/auth/forget-password";
  })();

  return (
    <Card className="w-full max-w-[480px] mx-auto rounded-3xl border-0 bg-white shadow-2xl dark:bg-card dark:shadow-none dark:border">
      <CardContent className="px-6 py-4 sm:px-8 sm:py-5">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/drgodly-logo.jpeg"
            alt="DrGodly"
            width={56}
            height={56}
            className="h-14 w-14 rounded-2xl object-cover shadow-lg"
          />
          <h2 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
            Welcome back
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-muted-foreground">
            Sign in to your DrGodly account
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSignin)} className="mt-8">
            <FieldGroup>
              {/* email */}
              <Controller
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <InputGroup className="h-13 rounded-xl">
                      <InputGroupAddon align="inline-start">
                        <Mail className="h-4 w-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        {...field}
                        id="email"
                        aria-invalid={fieldState.invalid}
                        placeholder="me@example.com"
                      />
                    </InputGroup>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* password */}
              <Controller
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <FieldLabel htmlFor="password">Password</FieldLabel>
                      <Link
                        href={forgetPasswordHref}
                        className="text-sm font-medium text-primary hover:text-primary/80"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <InputGroup className="h-13 rounded-xl">
                      <InputGroupAddon align="inline-start">
                        <LockKeyhole className="h-4 w-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        {...field}
                        id="password"
                        aria-invalid={fieldState.invalid}
                        placeholder="Enter your password"
                        autoComplete="off"
                        type={isPasswordVisible ? "text" : "password"}
                      />
                      <InputGroupAddon
                        align="inline-end"
                        className="cursor-pointer"
                        onClick={handlePasswordVisibility}
                      >
                        {isPasswordVisible ? <Eye /> : <EyeOff />}
                      </InputGroupAddon>
                    </InputGroup>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Turnstile
                onToken={handleCaptchaToken}
                onExpire={handleCaptchaExpire}
              />

              <Controller
                control={form.control}
                name="rememberMe"
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="rememberme"
                      defaultChecked={field.value}
                      onCheckedChange={(checked) => {
                        field.onChange(checked);
                      }}
                    />
                    <FieldLabel
                      htmlFor="rememberme"
                      className="text-sm font-normal"
                    >
                      Remember me
                    </FieldLabel>
                  </div>
                )}
              />

              <div className="relative">
                {lastMethod === "email" && <LastUsedBadge />}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-13 w-full rounded-xl text-base font-semibold shadow-lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </Button>
              </div>
            </FieldGroup>
          </form>
        </Form>

        {/* Divider */}
        <div className="my-7 flex items-center gap-4">
          <div className="h-px flex-1 bg-border" />
          <span className="text-sm text-slate-400">or continue with</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Social login */}
        <div className="grid grid-cols-2 gap-4">
          <OauthButton
            oauthName="google"
            label="Google"
            isFormSubmitting={isSubmitting}
            isLastUsed={lastMethod === "google"}
            className="h-12 rounded-xl"
          />
          <OauthButton
            oauthName="github"
            label="GitHub"
            isFormSubmitting={isSubmitting}
            isLastUsed={lastMethod === "github"}
            className="h-12 rounded-xl"
          />
        </div>

        {/* Switch to sign up */}
        <p className="mt-7 text-center text-sm text-slate-500 dark:text-muted-foreground">
          {"Don't have an account? "}
          <Link
            href={`/auth/sign-up${queryString}`}
            className="font-semibold text-primary hover:text-primary/80"
          >
            Create one
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default SigninTest;
