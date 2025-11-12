import {
  Button,
  Dialog,
  Header,
  IconButton,
  Switch,
  Text,
  TextField,
} from "@hdfclife-insurance/one-x-ui";
import { Eye, EyeSlash, SignIn } from "@phosphor-icons/react";
import { useState } from "react";

export default function LoginModal() {
  console.log("LoginModal component is rendering!");
  const [loginDialog, setLoginDialog] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="bg-white min-h-dvh">
      <Header className="flex justify-between gap-8 items-center">
        <Header.Logo />
        <Button
          variant="secondary"
          color="gray"
          startIcon={<SignIn />}
          onClick={() => {
            console.log("Login button clicked!");
            setLoginDialog(true);
          }}
        >
          Login
        </Button>
      </Header>

      {/* Login Dialog  */}
      <Dialog
        title="Welcome back,"
        description="Login to get started"
        open={loginDialog}
        classNames={{
          content: "data-[padding=md]:[--padding:1.5rem]",
          title: "font-semibold",
          description: "text-gray-700 text-base",
        }}
        closeButtonProps={{
          variant: "secondary",
          color: "gray",
          size: "xs",
        }}
        onOpenChange={(details) => setLoginDialog(details.open)}
      >
        <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
          <TextField variant="underline" label="Email id" />
          <TextField
            type={showPassword ? "text" : "password"}
            variant="underline"
            rightSection={
              <IconButton
                variant="tertiary"
                color="gray"
                size="sm"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeSlash /> : <Eye />}
              </IconButton>
            }
            label="Password"
          />
          <Button variant="link">Forget password</Button>
          <Button fullWidth>Login</Button>
        </form>
      </Dialog>
    </div>
  );
}
