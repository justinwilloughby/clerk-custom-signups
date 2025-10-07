'use client';

import { useUser } from "@clerk/nextjs";
import { useState } from "react";

export default function VerifyPhone( { onSuccess, allowSkip }: { onSuccess: () => void, allowSkip: boolean } ) {
  const { isLoaded, isSignedIn, user } = useUser();
  const [verifying, setVerifying] = useState(false);
  const [phoneCode, setPhoneCode] = useState('');

  if (!isLoaded || !isSignedIn || !user) return null;

  const handleSendCode = async () => {
    if (!isLoaded || !isSignedIn || !user) return;

    const phoneNumber = user.phoneNumbers[0];

    if (!phoneNumber) return;

    try {
      await phoneNumber.prepareVerification();
      setVerifying(true);
    } catch (error) {
      console.error(JSON.stringify(error, null, 2));
    }
  }

  const handleVerifyPhone = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isLoaded || !isSignedIn || !user) return;

    const phoneNumber = user.phoneNumbers[0];

    try {
      const phoneVerifyAttempt = await phoneNumber.attemptVerification({ code: phoneCode });

      if (phoneVerifyAttempt.verification.status === 'verified') {
        onSuccess();
      }
    } catch (error) {
      console.error(JSON.stringify(error, null, 2));
    }
  }

  if (verifying) {
    return (
      <form onSubmit={handleVerifyPhone}>
        <div>
          <label htmlFor="code">Phone Code</label>
          <input type="text" name="code" value={phoneCode} onChange={(e) => setPhoneCode(e.target.value)} />
        </div>
        <div>
          <button type="submit">Verify Phone</button>
        </div>
        {allowSkip && (
          <div>
            <button onClick={() => onSuccess()}>Skip</button>
          </div>
        )}
      </form>
    )
  }

  return (
    <div>
      <h1>We need to verify your phone number {user.phoneNumbers[0].phoneNumber}</h1>
      <button onClick={() => handleSendCode()}>Send Code</button>
      {allowSkip && (
        <div>
          <button onClick={() => onSuccess()}>Skip</button>
        </div>
      )}
    </div>
  )

  
}