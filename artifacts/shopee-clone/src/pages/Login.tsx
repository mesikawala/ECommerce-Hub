import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLoginUser } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLoginUser();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(
      { data: { email, password } },
      {
        onSuccess: (res) => {
          login(res.token);
          if (res.user.role === 'seller') {
            setLocation("/seller/dashboard");
          } else {
            setLocation("/");
          }
          toast({ title: "Welcome back!" });
        },
        onError: () => {
          toast({ title: "Login failed", description: "Invalid email or password", variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4">
      <div className="container max-w-4xl mx-auto flex bg-white rounded-xl shadow-2xl overflow-hidden min-h-[500px]">
        <div className="w-1/2 bg-primary-foreground hidden md:flex flex-col items-center justify-center p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 pattern-dots pattern-primary/10 pattern-size-4"></div>
          <div className="relative z-10">
            <h2 className="text-4xl font-black text-primary mb-4">ShopNow</h2>
            <p className="text-muted-foreground font-medium">The best place to buy and sell online. Join millions of users today.</p>
          </div>
        </div>
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <h1 className="text-2xl font-bold mb-6">Log in</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
              </div>
              <Input 
                id="password" 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full h-12 text-lg font-bold" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? "Logging in..." : "Log In"}
            </Button>
          </form>
          <div className="mt-8 text-center text-sm text-muted-foreground">
            New to ShopNow? <Link href="/register" className="text-primary font-bold hover:underline">Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  );
}