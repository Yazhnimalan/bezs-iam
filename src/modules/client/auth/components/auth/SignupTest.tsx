"use client";

import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  SignupFormSchema,
  TSignupFormSchema,
} from "@/modules/entities/schemas/auth";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { useState, useCallback } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  ArrowRight,
  AtSign,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useServerAction } from "zsa-react";
import { signupAction } from "@/modules/server/presentation/actions/auth";
import { toast } from "sonner";
import { handleZSAError } from "@/modules/client/shared/error/handleZSAError";
import OauthButton from "./OauthButton";
import { Link } from "@/i18n/navigation";
import { Turnstile } from "../shared/Turnstile";
import { Checkbox } from "@/components/ui/checkbox";

function SignupTest() {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | undefined>();
  const handleCaptchaToken = useCallback(
    (token: string) => setCaptchaToken(token),
    [],
  );
  const handleCaptchaExpire = useCallback(() => setCaptchaToken(undefined), []);

  const form = useForm<TSignupFormSchema>({
    resolver: zodResolver(SignupFormSchema),
    defaultValues: {
      name: "",
      username: "",
      email: "",
      password: "",
      rememberMe: true,
    },
  });
  const { isSubmitting } = form.formState;

  const { execute } = useServerAction(signupAction, {
    onSuccess: () => {
      toast.success("Signup successful");
    },
    onError: ({ err }) => {
      handleZSAError<TSignupFormSchema>({
        err,
        form,
        fallbackMessage: "Signup failed",
      });
    },
  });

  function handlePasswordVisibility() {
    setIsPasswordVisible((prev) => !prev);
  }

  async function handleSignup(values: TSignupFormSchema) {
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
            Create your account
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-muted-foreground">
            Join DrGodly for secure, connected care
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSignup)} className="mt-8">
            <FieldGroup>
              {/* name */}
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="name">Name</FieldLabel>
                    <InputGroup className="h-13 rounded-xl">
                      <InputGroupAddon align="inline-start">
                        <User className="h-4 w-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        {...field}
                        id="name"
                        aria-invalid={fieldState.invalid}
                        placeholder="Name"
                      />
                    </InputGroup>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* username */}
              <Controller
                control={form.control}
                name="username"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="username">Username</FieldLabel>
                    <InputGroup className="h-13 rounded-xl">
                      <InputGroupAddon align="inline-start">
                        <AtSign className="h-4 w-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        {...field}
                        id="username"
                        aria-invalid={fieldState.invalid}
                        placeholder="your_username"
                      />
                    </InputGroup>
                    <FieldDescription>
                      Only lowercase letters, numbers, and underscores
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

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
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <InputGroup className="h-13 rounded-xl">
                      <InputGroupAddon align="inline-start">
                        <LockKeyhole className="h-4 w-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        {...field}
                        id="password"
                        aria-invalid={fieldState.invalid}
                        placeholder="Password"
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
                    <FieldDescription>
                      Password must be at least 8 characters long
                    </FieldDescription>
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

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-13 w-full rounded-xl text-base font-semibold shadow-lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create an account
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </Button>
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
            className="h-12 rounded-xl"
          />
          <OauthButton
            oauthName="github"
            label="GitHub"
            isFormSubmitting={isSubmitting}
            className="h-12 rounded-xl"
          />
        </div>

        {/* Switch to sign in */}
        <p className="mt-7 text-center text-sm text-slate-500 dark:text-muted-foreground">
          {"Already have an account? "}
          <Link
            href={`/auth/sign-in${queryString}`}
            className="font-semibold text-primary hover:text-primary/80"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default SignupTest;
