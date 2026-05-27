import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardFooter, CardHeader } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { Store, User } from 'lucide-react';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Register = () => {
  const [role, setRole] = useState('user'); // 'user' or 'vendor'
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    shopName: '',
    gstNumber: '',
    businessAddress: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = role === 'user' 
        ? `${BASE_URL}/auth/signup`
        : `${BASE_URL}/auth/vendor/signup`;

      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        ...(role === 'vendor' && {
          shopName: formData.shopName,
          gstNumber: formData.gstNumber,
          businessAddress: formData.businessAddress,
          description: formData.description
        })
      };

      const response = await axios.post(
        endpoint, 
        payload, 
        { withCredentials: true }
      );
      
      console.log("register response", response.data);

      // Redirect based on role
      if (role === 'vendor') {
        alert("Vendor account created! Waiting for admin approval.");
        navigate('/login');
      } else {
        navigate('/login'); // or user dashboard
      }

    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 bg-muted/30 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Create an account</h1>
          <p className="text-muted-foreground">Join NexusMart today</p>
        </div>

        <Card className="border-0 shadow-xl shadow-primary/5">
          <CardHeader>
            <div className="grid grid-cols-2 gap-4 mb-2">
              <button 
                type="button"
                onClick={() => setRole('user')}
                className={`flex flex-col items-center justify-center py-4 rounded-xl border-2 transition-all ${role === 'user' ? 'border-primary bg-primary/5 text-primary' : 'border-transparent bg-secondary text-muted-foreground hover:bg-secondary/80'}`}
              >
                <User size={24} className="mb-2" />
                <span className="font-medium">Customer</span>
              </button>
              
              <button 
                type="button"
                onClick={() => setRole('vendor')}
                className={`flex flex-col items-center justify-center py-4 rounded-xl border-2 transition-all ${role === 'vendor' ? 'border-primary bg-primary/5 text-primary' : 'border-transparent bg-secondary text-muted-foreground hover:bg-secondary/80'}`}
              >
                <Store size={24} className="mb-2" />
                <span className="font-medium">Vendor</span>
              </button>
            </div>
            <p className="text-sm text-center text-muted-foreground mt-4">
              {role === 'user' ? 'Browse and buy premium products.' : 'Start selling your products to thousands.'}
            </p>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && <p className="text-red-500 text-sm text-center">{error}</p>}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none">First Name</label>
                  <Input 
                    name="firstName"
                    placeholder="John" 
                    value={formData.firstName}
                    onChange={handleChange}
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none">Last Name</label>
                  <Input 
                    name="lastName"
                    placeholder="Doe" 
                    value={formData.lastName}
                    onChange={handleChange}
                    required 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none">Email Address</label>
                  <Input 
                    type="email" 
                    name="email"
                    placeholder="name@example.com" 
                    value={formData.email}
                    onChange={handleChange}
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none">Phone Number</label>
                  <Input 
                    type="tel" 
                    name="phone"
                    placeholder="+91 98765 43210" 
                    value={formData.phone}
                    onChange={handleChange}
                    required 
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Password</label>
                <Input 
                  type="password" 
                  name="password"
                  placeholder="Create a strong password" 
                  value={formData.password}
                  onChange={handleChange}
                  required 
                />
              </div>

              {role === 'vendor' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium leading-none">Shop Name</label>
                      <Input 
                        name="shopName"
                        placeholder="e.g., TechGear" 
                        value={formData.shopName}
                        onChange={handleChange}
                        required 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium leading-none">GST Number</label>
                      <Input 
                        name="gstNumber"
                        placeholder="22AAAAA0000A1Z5" 
                        value={formData.gstNumber}
                        onChange={handleChange}
                        required 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Business Address</label>
                    <Input 
                      name="businessAddress"
                      placeholder="123 Street, City, State, ZIP" 
                      value={formData.businessAddress}
                      onChange={handleChange}
                      required 
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Shop Description</label>
                    <textarea 
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-shadow"
                      placeholder="Tell us about what you sell..."
                      required
                    />
                  </div>
                </>
              )}

              <Button type="submit" variant="gradient" className="w-full mt-2 h-12 text-base" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </CardContent>
          </form>

          <CardFooter className="flex justify-center border-t p-6 mt-2">
            <p className="text-sm text-muted-foreground">
              Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Register;