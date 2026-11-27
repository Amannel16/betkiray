import React, { useState, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import SignInScreen from "./SignInScreen";
import SignUpScreen from "./SignUpScreen";

const AuthGate: React.FC = () => {
  const [mode, setMode] = useState<"in" | "up">("in");
  const { session } = useAuth();
  const nav = useNavigation<any>();

  useEffect(() => {
    if (session) {
      if (nav.canGoBack()) {
        nav.goBack();
      }
    }
  }, [session, nav]);

  return mode === "in"
    ? <SignInScreen onSwitch={() => setMode("up")} />
    : <SignUpScreen onSwitch={() => setMode("in")} />;
};

export default AuthGate;
