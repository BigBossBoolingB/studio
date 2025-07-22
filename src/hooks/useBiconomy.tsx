
'use client';
import { SmartAccount, SmartAccountConfig } from "@biconomy/smart-account";
import { ParticleAuthModule, ParticleProvider } from "@biconomy/particle-auth";
import { ethers } from "ethers";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { ChainId } from "@biconomy/core-types";

const BiconomyContext = createContext<BiconomyContextType | undefined>(undefined);

interface BiconomyContextType {
    smartAccount: SmartAccount | null;
    login: () => Promise<void>;
    logout: () => Promise<void>;
    isLoggedIn: boolean;
    userInfo: any;
    provider: ethers.providers.Provider | null;
    address: string;
}

export const BiconomyProvider = ({ children }: { children: ReactNode }) => {
  const [smartAccount, setSmartAccount] = useState<SmartAccount | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [provider, setProvider] = useState<ethers.providers.Provider | null>(null);
  const [address, setAddress] = useState<string>("");
  const [particle, setParticle] = useState<ParticleAuthModule | null>(null);

  useEffect(() => {
    const initializeBiconomy = async () => {
      const particle = new ParticleAuthModule({
        projectId: "731ddd14-9770-4ef4-8b9e-0bb09a142999",
        clientKey: "c6b2T7v2VfVj9b0a1a2b3c4d5e6f7g8h",
        appId: "3e5a4d1f-8a2b-4c6d-9e0a-1b2c3d4e5f6a",
        chainName: "Mumbai",
        chainId: ChainId.MUMBAI,
        wallet: {
            displayWalletEntry: true,
            defaultWalletEntryPosition: "BR"
        }
      });
      setParticle(particle);
    };
    initializeBiconomy();
  }, []);

  const login = async () => {
    if (!particle) return;
    try {
        const userInfo = await particle.auth.login();
        const particleProvider = new ParticleProvider(particle.auth);
        const web3Provider = new ethers.providers.Web3Provider(
          particleProvider,
          "any"
        );

        setProvider(web3Provider);
        setUserInfo(userInfo);
        setIsLoggedIn(true);

        const smartAccountConfig: SmartAccountConfig = {
          entryPointAddress: '0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789',
          bundlerUrl: "https://bundler.biconomy.io/api/v2/80001/nJPK7B3ru.dd7f7861-190d-41bd-af80-6877f74b8f44",
          // biconomyPaymasterApiKey: "YOUR_PAYMASTER_KEY", // Not needed for this example
          chainId: ChainId.MUMBAI
        };

        const sa = new SmartAccount(web3Provider, smartAccountConfig);
        await sa.init();
        
        setSmartAccount(sa);
        const newAddress = await sa.getSmartAccountAddress();
        setAddress(newAddress);

    } catch(e) {
        console.error("Login failed", e);
    }
  };

  const logout = async () => {
    if (!particle) return;
    try {
        await particle.auth.logout();
        setIsLoggedIn(false);
        setUserInfo(null);
        setAddress("");
        setSmartAccount(null);
    } catch(e) {
        console.error("Logout failed", e)
    }
  };
  
  return (
    <BiconomyContext.Provider value={{ smartAccount, login, logout, isLoggedIn, userInfo, provider, address }}>
      {children}
    </BiconomyContext.Provider>
  );
};

export const useBiconomy = () => {
    const context = useContext(BiconomyContext);
    if(context === undefined) {
        throw new Error('useBiconomy must be used within a BiconomyProvider');
    }
    return context;
}
