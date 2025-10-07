'use client'

import VerifyPhone from "@/components/verify-phone";
import { useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";

/*
  Sign up methods:
  - Email/password (email verification required)
  - Social SSO (email verified automatically)

  Phone number requirements:
  - Phone not required.
  - Verification not required.
*/
export default function SignUpThree() {
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailCode, setEmailCode] = useState('');
  const [verifying, setVerifying] = useState('');
  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isLoaded) return;

    try {
      await signUp.create({
        emailAddress,
        password,
        phoneNumber,
      });

      await signUp.prepareEmailAddressVerification({
        strategy: 'email_code',
      });

      setVerifying('email');
    } catch (error) {
      console.error(JSON.stringify(error, null, 2));
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isLoaded) return;

    try {
      const signUpAttempt = await signUp.attemptEmailAddressVerification({
        code: emailCode,
      });

      if (signUpAttempt.status === 'complete') {

        // NOTE: Cannot perform another action on a completed signUp attempt.
        // This means we cannot do this as part of the signUp unless we make the field required for everyone.
        // We CAN and SHOULD collect the phone and add it as part of the initial signUp attempt though. That's what we're doign in the signUp.create().
        // await signUp.preparePhoneNumberVerification({
        //   strategy: 'phone_code',
        // });

        await setActive({
          session: signUpAttempt.createdSessionId,
        });

        if (phoneNumber) {
          setVerifying('phone');
        } else {
          router.push('/');
        }
      } else {
        console.error(JSON.stringify(signUpAttempt, null, 2));
      }
    } catch (error) {
      console.error(JSON.stringify(error, null, 2));
    }
  };

  if (verifying === 'email') {
    return (
      <form onSubmit={handleVerifyEmail}>
        <div>
          <label htmlFor="code">Email Code</label>
          <input type="text" name="code" value={emailCode} onChange={(e) => setEmailCode(e.target.value)} />
        </div>
        <div>
          <button type="submit">Verify Email</button>
        </div>
      </form>
    );
  }

  if (verifying === 'phone') {
    return (
      <VerifyPhone allowSkip={true} onSuccess={() => {
        router.push('/');
      }} />
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email">Email</label>
        <input type="email" name="email" value={emailAddress} onChange={(e) => setEmailAddress(e.target.value)} required/>
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} required/>
      </div>
      <div>
        <label htmlFor="phone">Phone</label>
        <input type="tel" name="phone" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
      </div>
      <div>
        <button type="submit">Continue</button>
      </div>
    </form>
  );
}