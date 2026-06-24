import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useRegisterUser } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";

export default function Register() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegisterUser();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"buyer" | "seller">("buyer");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(
      { data: { name, email, password, role } },
      {
        onSuccess: (res) => {
          login(res.token);
          if (res.user.role === 'seller') {
            setLocation("/seller/dashboard");
          } else {
            setLocation("/");
          }
          toast({ title: "Account created successfully!" });
        },
        onError: () => {
          toast({ title: "Registration failed", description: "Please check your details and try again", variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4">
      <div className="container max-w-4xl mx-auto flex bg-white rounded-xl shadow-2xl overflow-hidden min-h-[600px]">
        <div className="w-1/2 bg-primary-foreground hidden md:flex flex-col items-center justify-center p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 pattern-dots pattern-primary/10 pattern-size-4"></div>
          <div className="relative z-10">
            <h2 className="text-4xl font-black text-primary mb-4">ShopNow</h2>
            <p className="text-muted-foreground font-medium">Create an account and start your journey with us.</p>
          </div>
        </div>
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center overflow-y-auto">
          <h1 className="text-2xl font-bold mb-6">Sign up</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input 
                id="name" 
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <div className="space-y-3 pt-2">
              <Label>I want to:</Label>
              <RadioGroup value={role} onValueChange={(v: "buyer" | "seller") => setRole(v)} className="flex gap-4">
                <div className="flex items-center space-x-2 border rounded-md p-3 flex-1 cursor-pointer" onClick={() => setRole("buyer")}>
                  <RadioGroupItem value="buyer" id="buyer" />
                  <Label htmlFor="buyer" className="cursor-pointer">Buy products</Label>
                </div>
                <div className="flex items-center space-x-2 border rounded-md p-3 flex-1 cursor-pointer" onClick={() => setRole("seller")}>
                  <RadioGroupItem value="seller" id="seller" />
                  <Label htmlFor="seller" className="cursor-pointer">Sell products</Label>
                </div>
              </RadioGroup>
            </div>
            <Button type="submit" className="w-full h-12 text-lg font-bold mt-4" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? "Creating account..." : "Sign Up"}
            </Button>
          </form>
          <div className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account? <Link href="/login" className="text-primary font-bold hover:underline">Log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}