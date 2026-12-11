import { useState } from 'react';
import { Screen, Toast } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import { FunnelHeader, asset } from './parts';
import './funnel.css';

/** placeholder credentials from the Figma frame */
const EMAIL = 'andrewjackson@yahoo.com';
const PASSWORD = 'uEIT4WL0hz';

/** Web funnel · "Activate your account" — Figma 104:11374. "Go to the App" opens the app (Welcome). */
export default function FunnelActivate() {
  const { go } = useFlow();
  const [toast, setToast] = useState<{ id: number; title: string } | null>(null);

  const copy = (what: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setToast({ id: Date.now(), title: `${what} copied` });
  };

  return (
    <Screen padded={false} className="fn fn-activate" overlay={<Toast open={!!toast} id={toast?.id} title={toast?.title ?? ''} onClose={() => setToast(null)} />}>
      <FunnelHeader />
      <div className="fn-stepper" aria-label="Step 2 of 2">
        <div className="fn-stepper__labels">
          <span>Purchase</span>
          <span className="is-on">Log In</span>
        </div>
        <div className="fn-stepper__track">
          <span className="fn-stepper__dot is-done">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
          </span>
          <span className="fn-stepper__line" />
          <span className="fn-stepper__dot is-current">
            <i />
          </span>
        </div>
      </div>

      <div className="fn-activate__body">
        <div className="fn-title">
          <h1>Activate your account</h1>
          <p className="fn-title__sub16">We’re thrilled to have you! To get access to your AI Hairstyles, please follow these instructions</p>
        </div>

        <div className="fn-box">
          <div className="fn-box__head">
            <b>Log In Automatically</b>
            <span>Tap the button below to access Reface App, and you will be logged in to your account automatically</span>
          </div>
          <button className="fn-btn fn-btn--white" onClick={() => go('welcome')}>
            Go to the App
          </button>
        </div>

        <div className="fn-or fn-or--plain">
          <i />
          <span>or</span>
          <i />
        </div>

        <div className="fn-box">
          <div className="fn-box__head">
            <b>Log In Manually</b>
          </div>
          <div className="fn-creds">
            <div className="fn-creds__box">
              <div className="fn-creds__row">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                  <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
                  <path d="m3 5.5 7 5.2 7-5.2" />
                </svg>
                <span>{EMAIL}</span>
              </div>
              <i />
              <div className="fn-creds__row">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                  <circle cx="10" cy="6" r="3.6" />
                  <path d="M10 9.6V18m0-3.5h2.4M10 17h2" strokeLinecap="round" />
                </svg>
                <span>{PASSWORD}</span>
              </div>
            </div>
            <div className="fn-creds__copy">
              <button onClick={() => copy('Email', EMAIL)}>Copy</button>
              <button onClick={() => copy('Password', PASSWORD)}>Copy</button>
            </div>
          </div>
          <p className="fn-box__note">Your credentials will also be sent to the email address you entered earlier</p>

          <ol className="fn-howto">
            <li>
              <span className="fn-howto__rail">
                <b>1</b>
                <img src={asset('act-line1.svg')} alt="" />
              </span>
              <div>
                <p>
                  Download the <b>Reface: Face swap &amp; photo </b>app by tapping the button below
                </p>
                <button className="fn-btn fn-btn--white fn-btn--48" onClick={() => go('welcome')}>
                  <img src={asset('act-cloud.svg')} width={20} height={20} alt="" />
                  Download Reface App
                </button>
              </div>
            </li>
            <li>
              <span className="fn-howto__rail">
                <b>2</b>
                <img src={asset('act-line2.svg')} alt="" />
              </span>
              <div>
                <p>
                  Click the button <b>“I have an Account”</b>
                </p>
                <div className="fn-howto__shot" aria-hidden>
                  <div className="fn-mini">
                    <div className="fn-mini__shade" />
                    <div className="fn-mini__text">
                      <span>Welcome to Reface</span>
                      <b>
                        Create AI Content
                        <br />
                        with Your Face
                      </b>
                    </div>
                    <span className="fn-mini__start">
                      Let’s Start
                      <img src={asset('act-next.svg')} width={12.57} height={12.57} alt="" />
                    </span>
                  </div>
                  <span className="fn-mini__account">I Have an Account</span>
                  <img className="fn-mini__tap-r" src={asset('act-tap-r.svg')} width={60} height={64} alt="" />
                  <img className="fn-mini__tap-l" src={asset('act-tap-l.svg')} width={57} height={64} alt="" />
                </div>
              </div>
            </li>
            <li>
              <span className="fn-howto__rail">
                <b>3</b>
              </span>
              <div>
                <p>Log Into Reface App using your credentials above</p>
              </div>
            </li>
          </ol>
        </div>

        <div className="fn-box">
          <div className="fn-box__head">
            <b>Start using your subscription</b>
            <span>Get your results and create new looks of yourself with Reface</span>
          </div>
          <div className="fn-tutor" aria-hidden>
            <div className="fn-tutor__phone" style={{ ['--fn-mask' as string]: `url(${asset('act-mask.svg')})` }}>
              <div className="fn-tutor__screen">
                <img className="fn-tutor__app" src={asset('act-app.jpg')} alt="" />
                <div className="fn-tutor__sbar">
                  <span>4:20</span>
                  <img src={asset('act-sbar.svg')} width={51.4} height={8.75} alt="" />
                </div>
              </div>
              <img className="fn-tutor__bezel" src={asset('act-iphone.png')} alt="" />
            </div>
            <img className="fn-tutor__arrow" src={asset('act-arrow.svg')} alt="" />
          </div>
        </div>

        <div className="fn-box fn-box--help">
          <div className="fn-box__head">
            <b>Need help?</b>
            <span>
              In case of any problems with downloading or accessing the app, please contact us via <u>support@refaceapp.com</u>
            </span>
          </div>
        </div>
      </div>
    </Screen>
  );
}
