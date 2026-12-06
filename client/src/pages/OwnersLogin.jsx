import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { useHoa } from "../context/HoaContext";
import { useError } from "../context/ErrorContext";
import ForgotPasswordDialog from "../components/ForgotPasswordDialog";
import { getAWSResource } from "../utils/awsHelper";

export default function OwnersLogin({loginType}) {
  const { hoaId } = useParams();
  const navigate = useNavigate();
  const { hoa, loading, error, fetchHoaById } = useHoa();
  const { setAppError } = useError();
  const [email, setEmail] = useState("");
  //  const [email, setEmail] = useState("daniel@gmail.com");
  //  const [email, setEmail] = useState("katherine@gmail.com");


  // const [email, setEmail] = useState("admin@retreatia.com");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showForgotPasswordDialog, setShowForgotPasswordDialog] = useState(false);


  // useEffect(() => {
  //   localStorage.setItem("logonType", loginType);
  // }, [loginType]);

  useEffect(() => {
    localStorage.removeItem("token");
    if (hoa && hoa.use_demo_mode === 1) {
      setPassword("123456");
     // setEmail("jim.velasco@gmail.com");
       setEmail("katherinepvelasco@gmail.com");
      if (hoaId === 'LODGE') {
        setEmail('jim.lodge@gmail.com');
      }
       if (hoaId === 'TIMBER') {
        setEmail('katherinepvelasco@gmail.com');
      }
    //  console.log("OwnersLogin component mounted", hoa);
    }
    }, []);

  useEffect(() => {
    if (hoaId) {
      // if (hoaId === 'LODGE') {
      //   setEmail('jim.lodge@gmail.com');
      // }
      // if (hoaId === 'TIMBER') {
      //   setEmail('jim.timber@gmail.com');
      // }


      fetchHoaById(hoaId).catch((err) => {
        setAppError(err.message || "Failed to load HOA data");
        navigate(`/${hoaId}/error`);
      });
    }
  }, [hoaId, fetchHoaById, setAppError, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setAppError("Email and password are required");
      navigate(`/${hoaId}/error`);
      return;
    }

    setIsLoggingIn(true);
    try {
      const response = await axios.post("/users/login", {
        hoaid: hoaId,
        email,
        password
      });

      if (response.status === 200 && response.data.token) {
      //  console.log("Login successful", response.data);
        localStorage.setItem("token", response.data.token);
         const user = response.data.user; 
         const unum = user.unitnumber;
         localStorage.setItem('unitNumber',unum);
         
        const flag = user.role; 

         localStorage.setItem('logonType',flag)
      //  console.log('owner login role',flag)
        let nav = `/${hoaId}/ownervehicles/${flag}`;
        if (flag === 'admin') {
          //  nav = `/${hoaId}/onsite`;
             nav = `/${hoaId}/dashboard`;
        }
         if (flag === 'enforcer') {
            nav = `/${hoaId}/onsite`;
        }
        navigate(nav);
     //  console.log('nav is', nav)
        }

       

        //navigate(`/${hoaId}/admin`),

       // navigate(`/${hoaId}/dashboard`);
       //  navigate(`/${hoaId}/ownervehicles/${flag}`);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Login failed";
      console.error(errorMessage);
      setAppError(errorMessage);
      navigate(`/${hoaId}/error`);
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (loading) {
    return <div>Loading HOA data...</div>;
  }

  if (error) {
    setAppError(error);
    navigate(`/${hoaId}/error`);
    return null;
  }

  let backgroundImage = '';
  if (hoa) {
    backgroundImage = getAWSResource(hoa, 'BI');
    // console.log('hoaid',hoa.hoaid)

    // console.log('OTC',getAWSResource(hoa,'OTC'));
    // console.log('RTC',getAWSResource(hoa,'RTC'));
  }

  const title = loginType === 'tenant' ? 'Tenant' : 'Owner';


  return (
    <div style={{
      backgroundImage: `url('${backgroundImage}')`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
      minHeight: "100vh",
    }}>
      <div className="standardtitlebar_nh" onClick={() => navigate(`/${hoaId}`)}>
        <h3 >HOA Parking Solutions </h3>
        <h3 style={{ marginTop: "5px" ,color:"#ffffff"}}>{hoa && hoa.name}</h3>
      </div>

      <div className="loginboxes">
        <div style={{ marginTop: "10px", textAlign: "center" }}>
          <h2 >{title} Login</h2>

        </div>
        <form onSubmit={handleSubmit} style={{ marginTop: "10px",marginLeft:"5px" }}>
          <div style={{ marginBottom: "15px" }}>
            <label htmlFor="email" style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              Email
            </label>
            <input className="standardinput"
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label htmlFor="password" style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              Password
            </label>
            <input className="standardinput"
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
            <div style={{ marginTop: "8px", textAlign: "right" }}>
             
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setShowForgotPasswordDialog(true);
                }}
                style={{ color: "#1976d2", textDecoration: "underline", fontSize: "14px", cursor: "pointer" }}
              >
                Forgot Password?
              </a>
            </div>

          </div>

          <div className="button-grid">
            <button className="btn btn-primary"
              type="submit"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? "Logging in..." : "Submit"}
            </button>
            <button className="btn btn-cancel"
              type="button"
              disabled={isLoggingIn}
              onClick={() => navigate(-1)}
            >
              {isLoggingIn ? "Logging in..." : "Cancel"}
            </button>
          </div>

          {/* <div style={{ display: 'flex', justifyContent: "space-between" }}>

            <button className="standardsubmitbutton"
              type="submit"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? "Logging in..." : "Submit"}
            </button>
            <button className="standardcancelbutton"
              type="button"
              disabled={isLoggingIn}
              onClick={() => navigate(-1)}
            >
              {isLoggingIn ? "Logging in..." : "Cancel"}
            </button>
          </div> */}


        </form>
        {/* 
        {hoa && (
          <div style={{ marginTop: "30px", padding: "15px", border: "1px solid #000000", borderRadius: "5px", backgroundColor: "#f5f5f5" }}>
            <p><strong>HOA ID:</strong> {hoa.hoaid}</p>
            <p><strong>HOA Name:</strong> {hoa.name}</p>
          </div>
        )} */}
      </div>

      <ForgotPasswordDialog
        isOpen={showForgotPasswordDialog}
        hoaId={hoaId}
        onClose={() => setShowForgotPasswordDialog(false)}
      />
    </div>
  );
}
