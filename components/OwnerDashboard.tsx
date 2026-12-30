"use client";
import { checkoutAttribution, trackCheckoutStart } from "@/lib/directory/ga4-browser";
import { directoryWebLink } from "@/lib/directory/web-link";
import { eligibleLocation, areaError } from "@/lib/directory/business-location";
import BusinessLocationFields from "./BusinessLocationFields";
import { descriptionLength, descriptionLimit } from "@/lib/directory/description";
import { galleryLimit, sourceImageLimit } from "@/lib/directory/gallery";
import { prepareDirectoryImage } from "@/lib/directory/prepare-image";
import { directoryThumbnail } from "@/lib/directory/thumbnail";
import OperatingHoursFields from "./OperatingHoursFields";
import { dealPromotions } from "@/lib/directory/promotions";
import DirectoryUpgradeNotice from "./DirectoryUpgradeNotice";
import AtgVerified from "./AtgVerified";
import { canUpgradeDirectoryListing, hasActiveDirectoryPlan } from "@/lib/directory/paid-status";
import ListingPreview from "./ListingPreview";
import { isWeek, hoursError, type DayHours } from "@/lib/directory/hours";
import MySubmissions from "./MySubmissions";
import {accountAdmin} from "@/lib/account-admin";
import ApprovalNotifications from "./ApprovalNotifications";
import CompleteAccount from "./CompleteAccount";
import {hasAccountContact} from "@/lib/account-contact";
import SignupCard,{Completion} from "./SignupCard";
import {ServiceAreas} from "./ServiceAreas";
import { allOfGwinnett, formatServiceAreas, serviceAreaCities } from "@/lib/directory/locations";
import { useEffect, useState, FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { additionalCategories, additionalCategoryError, additionalCategoryLimit, categories, services, canOmitStreet } from "@/lib/directory/categories";
import {blankSocial, networks} from "@/lib/directory/social";
const blank = {
  ...blankSocial,
  dealTitle:"", dealTerms:"", dealEnd:"",
  tier:"free", listingId: "",
  id: "",
  revision: 0,
  status: "",
  firstName: "",
  lastName: "",
  phone: "",
  name: "",
  providerType: "",
  category: "",
  categories: [] as string[],
  services: [] as string[],
  neighborhood: allOfGwinnett,
  address: "", streetAddress: "", city: "", zip: "", businessPhone: "",
  hideAddress: true, hidePhone: true,
  summary: "",
  publicPhone: "",
  url: "",
  social: "",
  booking: "",
  hours: "",
  weeklyHours: null as DayHours[] | null,
  logo: "",
  skipLogo: false,
  gallery: [] as string[],
};
export type Draft = typeof blank;
type Row = {
  premium_until: string | null; legacy:boolean; billing:boolean;
  id: string;
  revision: number;
  status: string;
  review_note: string;
  profilePath?: string | null;
  deletion_due_at: string | null;
  contact: Partial<Draft> & {onboarding?:boolean};
  draft: Partial<Draft> & {deal?:import("@/lib/directory/deal").DirectoryDeal};
};
const dueDate = (value: string) => new Date(value).toLocaleString("en-US", {dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York"}) + " ET";
function restoreDraft(saved: Partial<Draft>): Draft {
  const weeklyHours = isWeek(saved.weeklyHours) ? saved.weeklyHours : null;
  const neighborhood = formatServiceAreas(serviceAreaCities(saved.neighborhood ?? allOfGwinnett));
  const knownCategories = Object.values(categories).flat();
  const selected = Array.isArray(saved.categories) ? saved.categories.filter(c => knownCategories.includes(c)) : [];
  return {...blank, ...saved, categories: additionalCategories(saved.category, selected), weeklyHours, neighborhood, streetAddress: saved.streetAddress ?? saved.address ?? "",
    businessPhone: saved.businessPhone || saved.publicPhone || saved.phone || "",
    hideAddress: saved.hideAddress ?? !saved.address, hidePhone: saved.hidePhone ?? !saved.publicPhone};
}
const listingTypes = [
  { value: "independent", label: "Myself", description: "Customers hire me directly, even if I use a business name." },
  { value: "organization", label: "A business or organization", description: "I’m listing a company, team, or community group." },
];

const sections=["Business basics","Service area","Contact & links","Your business logo","Review"];
type Progress={listing_id:string,step:number,fields:Draft};
const labels: Record<string, string> = {
  unpaid: "Ready to submit",
  review: "In review",
  published: "Published",
  changes: "Changes requested",
  declined: "Declined",
};
import { browserClient } from "@/lib/browser-client";
export default function OwnerDashboard() {
  const [client] = useState(browserClient);
  const [session, setSession] = useState<Session | null>(null),
    [email, setEmail] = useState(""),
    [rows, setRows] = useState<Row[]>([]),
    [canOpenQueue, setCanOpenQueue] = useState(false);
  const [form, setForm] = useState<Draft | null>(null),
    [checkout, setCheckout] = useState<{id: string; url?: string; purpose?: "listing" | "billing"; confirming?: boolean; waiting?: boolean} | null>(null),
    [uploadIssue, setUploadIssue] = useState<{field: "logo" | "gallery"; message: string} | null>(null),
    [step,setStep]=useState(0),
    [progress,setProgress]=useState<Progress[]>([]),
    [signin,setSignin]=useState(false),
    [sent,setSent]=useState(false),
    [googleEnabled,setGoogleEnabled]=useState(false),
    [loaded,setLoaded]=useState(false),
    [account,setAccount]=useState({firstName:"",lastName:"",phone:"",name:""}),
    [msg, setMsg] = useState(""),
    [busy, setBusy] = useState(false);
  const [signupTier,setSignupTier]=useState("");
  useEffect(() => {
    const tier=new URLSearchParams(location.search).get("tier");
    if(tier==="free" || tier==="paid") setSignupTier(tier);
    else if(new URLSearchParams(location.search).get("mode")==="signup") setSignupTier("free");
    setSignin(new URLSearchParams(location.search).get("mode")==="signin");
    if (new URLSearchParams(window.location.search).get("mode") === "signin") setSignin(true);
    if (!client) return;
    const controller = new AbortController();
    fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + "/auth/v1/settings", {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
      signal: controller.signal,
    }).then(response => response.ok ? response.json() : null)
      .then(settings => setGoogleEnabled(settings?.external?.google === true))
      .catch(() => {});
    const { data } = client.auth.onAuthStateChange((_, s) => setSession(s));
    return () => { controller.abort(); data.subscription.unsubscribe(); };
  }, [client]);
  async function api(path: string, body?: unknown) {
    const file = body instanceof FormData;
    const res = await fetch("/api/directory/" + path, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        ...(session ? { Authorization: "Bearer " + session.access_token } : {}),
        ...(file ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : file ? body : JSON.stringify(body),
      cache: "no-store",
    });
    const out = await res.json();
    if (res.status === 403 && path === "progress")
      throw Error("We couldn’t verify this draft save. Your entries are still here. Please try again.");
    if (!res.ok) throw Error(out.error || "Please try again.");
    return out;
  }
  const [refreshKey, setRefreshKey] = useState(0);
  async function refresh() {
    const data = await api("owner");
    setRows(data.rows); setCanOpenQueue(data.canOpenQueue);
    setProgress(data.progress);
    setRefreshKey(key => key + 1);
    return data;
  }
  useEffect(() => {
    let active = true;
    if (!session) {
      setLoaded(false);setProgress([]);setRows([]);
      setCanOpenQueue(false);
      setForm(null);setCheckout(null);setUploadIssue(null);
      return;
    }
    api("owner")
      .then((data) => {
        if (!active) return;
        setRows(data.rows); setCanOpenQueue(data.canOpenQueue);setProgress(data.progress);setLoaded(true);
        if (hasAccountContact(session.user.user_metadata) && new URLSearchParams(location.search).get("next") === "approvals")
          location.replace("/admin/approvals");
      })
      .catch((e) => {
        if (active) setMsg(e.message);
      });
    return () => {
      active = false;
    };
  }, [session?.user.id]);
  useEffect(() => {
    const accessToken = session?.access_token;
    if (!accessToken || new URLSearchParams(window.location.search).get("payment") !== "returned")
      return;

    let listingId: string | null;
    try {
      listingId = new URLSearchParams(location.search).get("listing") || sessionStorage.getItem("atg-directory-checkout");
    } catch {
      return;
    }
    if (!listingId) return;

    const controller = new AbortController();
    setCheckout({ id: listingId, confirming: true });
    setMsg("");
    async function confirmPayment() {
      for (let attempt = 0; attempt < 20 && !controller.signal.aborted; attempt++) {
        const response = await fetch("/api/directory/checkout?" + new URLSearchParams({id:listingId!}), {
          headers: {Authorization:"Bearer " + accessToken}, cache:"no-store", signal:controller.signal
        });
        if (!response.ok) throw Error("Payment status unavailable");
        if ((await response.json()).completed) return true;
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
      return false;
    }
    confirmPayment()
      .then(async completed => {
        if (controller.signal.aborted) return;
        if (!completed) {
          setCheckout({ id: listingId, waiting: true });
          return;
        }
        const data = await refresh();
        if (controller.signal.aborted) return;
        const row = (data.rows as Row[]).find(r => r.id === listingId);
        setCheckout(null);
        if (row?.contact.onboarding) edit(row,"paid",data.progress);
        else setMsg("Your paid listing is active.");
        history.replaceState(history.state,"","/account");
        const { gtag } = window as Window & {
          gtag?: (command: "event", name: string, params: { value: number; currency: string }) => void;
        };
        if (typeof gtag !== "function" || sessionStorage.getItem("atg-directory-checkout") !== listingId)
          return;

        const trackedKey = "atg-directory-signup:" + listingId;
        try {
          if (localStorage.getItem(trackedKey)) {
            sessionStorage.removeItem("atg-directory-checkout");
            return;
          }
          localStorage.setItem(trackedKey, "1");
        } catch {
          // Session storage still prevents a repeat in this tab.
        }
        sessionStorage.removeItem("atg-directory-checkout");
        gtag("event", "directory_upgrade", { value: 12, currency: "USD" });
      })
      .catch(() => {
        if (!controller.signal.aborted && new URLSearchParams(location.search).has("payment")) {
          setCheckout({ id: listingId, waiting: true });
          setMsg("We couldn’t check your payment status just now.");
        }
      });
    return () => controller.abort();
  }, [session?.access_token]);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setMsg("");
    try {
      await fn();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Try again.");
    } finally {
      setBusy(false);
    }
  }
  function resume(saved: Progress) {
    const draft = restoreDraft(saved.fields);
    const overLimit = draft.categories.length > additionalCategoryLimit(draft.category);
    setUploadIssue(null);
    setForm(draft);
    setStep(overLimit ? 0 : saved.step === 4 && !draft.logo && !draft.skipLogo ? 3 : saved.step);
    setMsg(overLimit ? additionalCategoryError(draft.category) : "");
  }
  useEffect(()=>{
    if(!loaded || !session || !signupTier) return;
    const saved=progress.find(p=>!p.fields.id && p.fields.tier===signupTier);
    const pending = signupTier === "paid" && rows.find(r => r.contact.onboarding && !r.deletion_due_at);
    if(pending) edit(pending,"paid"); else if(saved) resume(saved); else edit(undefined,signupTier);
    setSignupTier("");
    const url=new URL(location.href);url.searchParams.delete("tier");url.searchParams.delete("mode");history.replaceState(history.state,"",url);
  },[loaded,signupTier,session]);
  function edit(row?: Row, tier="free", drafts=progress) {
    setUploadIssue(null);
    const existing=row&&drafts.find(p=>p.listing_id===row.id&&(p.fields.revision===row.revision || (row.contact.onboarding && !p.fields.id)));
    if(existing && row?.contact.onboarding){
      resume({...existing,fields:{...existing.fields,id:row.id,listingId:row.id,status:row.status,revision:row.revision,tier:"paid"}});
      return;
    }
    if(existing){resume(existing);return}
    const m=session?.user.user_metadata||{};
    let locationHint: {city?: string; zip?: string} = {};
    try { locationHint = JSON.parse(sessionStorage.getItem("atg-directory-location") || "{}") || {}; } catch {}
    setForm(
      row
        ? restoreDraft({
            ...row.contact,
            ...row.draft,
            url:row.draft.url || row.contact.url || "",
            dealTitle:row.draft.deal?.title || "", dealTerms:row.draft.deal?.terms || "", dealEnd:row.draft.deal?.end || "",
            id: row.id,listingId:row.id,
            revision: row.revision,
            status: row.status,
          })
        : { ...blank,tier,listingId:crypto.randomUUID(),firstName:m.firstName||m.given_name||m.full_name?.trim().split(/\s+/)[0]||"",lastName:m.lastName||m.family_name||m.full_name?.trim().split(/\s+/).slice(1).join(" ")||"",phone:m.phone||"",name:m.businessName||(session?.user.app_metadata.provider==="email" ? m.name : "")||"",city:m.city||locationHint.city||"",zip:m.zip||locationHint.zip||"" },
    );
    setStep(0);
    setMsg("");
  }
  function change(k: keyof Draft, v: unknown) {
    setForm((f) => f && { ...f, [k]: v });
  }
  function field(
    k: keyof Draft,
    label: string,
    required = false,
    type = "text",
  ) {
    return (
      <label>
        {label}
        <input
          type={type === "url" ? "text" : type}
          inputMode={type === "url" ? "url" : undefined}
          onBlur={type === "url" ? (e) => {
            const link = directoryWebLink(e.currentTarget.value);
            if (link !== null) change(k, link);
          } : undefined}
          required={required}
          value={String(form[k])}
          maxLength={type === "url" ? 1000 : 240}
          onChange={(e) => {
            const input = e.currentTarget;
            if (type === "url") input.setCustomValidity(directoryWebLink(input.value) === null ? "Enter a website address like example.com." : "");
            change(k, input.value);
          }}
        />
      </label>
    );
  }
  function toggle(k: "services" | "categories", v: string) {
    setForm(current => {
      if (!current) return current;
      const selected = current[k];
      if (selected.includes(v)) return { ...current, [k]: selected.filter(item => item !== v) };
      if (k === "categories" && (v === current.category || selected.length >= additionalCategoryLimit(current.category))) return current;
      return { ...current, [k]: [...selected, v] };
    });
  }
  function upload(files: File[], k: "logo" | "gallery") {
    run(async () => {
      setUploadIssue(null);
      try {
        const remaining = galleryLimit - form.gallery.length;
        if (k === "gallery" && files.length > remaining)
          throw Error(`Choose up to ${remaining} more photos for this gallery.`);
        if (files.some(file => !file.size || file.size > sourceImageLimit))
          throw Error("Choose JPG, PNG, or WebP files of 10 MB or less each.");
        for (const file of files) {
          const {display, preview} = await prepareDirectoryImage(file, k);
          const data = new FormData();
          data.set("file", display, "display");
          if (preview) data.set("thumbnail", preview, "thumbnail.jpg");
          if (k==="gallery") data.set("galleryListing",form.id || form.listingId);
          const {url} = await api("upload", data);
          setForm(current => current && (k === "logo"
            ? {...current, logo: url, skipLogo: false}
            : {...current, gallery: [...current.gallery, url]}));
        }
      } catch (error) {
        setUploadIssue({field: k, message: error instanceof Error ? error.message : "The upload failed. Please try again."});
      }
    });
  }
  async function openCheckout(id: string, purpose: "listing" | "billing" = "listing") {
    setCheckout({id, purpose});
    const attribution = await checkoutAttribution().catch(() => undefined);
    const {url, completed, submitted, isCheckout} = await api("checkout", {id, purpose, attribution});
    if (submitted || completed) {
      window.location.assign("/account?" + new URLSearchParams({ payment: "returned", listing: id }));
      return;
    }
    if (!url) throw Error("Stripe Checkout couldn’t open. Please try again.");
    setCheckout({id, url});
    try {
      sessionStorage.setItem("atg-directory-checkout", id);
    } catch {
      // Checkout works even when browser storage is unavailable.
    }
    if (isCheckout) await trackCheckoutStart().catch(() => undefined);
    window.location.assign(url);
  }

  const editing = rows.find(row=>row.id===form?.id);
  const premium = hasActiveDirectoryPlan(editing?.premium_until);
  const paidSignup=!premium && form?.tier==="paid" && (!form.id || editing?.status==="unpaid");
  const media = premium || editing?.legacy || paidSignup;
  const descriptionCount = descriptionLength(form?.summary || "");
  const descriptionOver = descriptionCount > descriptionLimit;
  const descriptionBlocked = descriptionOver && (step === 0 || step === 4);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const newsletter = new FormData(e.currentTarget as HTMLFormElement).get("newsletter") === "yes";
    await run(async()=>{
      if (form.categories.length > additionalCategoryLimit(form.category)) {
        setStep(0);
        throw Error(additionalCategoryError(form.category));
      }
      if ((step === 0 || step === 4) && form.name.length > 100) {
        setStep(0);
        throw Error("Shorten your business name to 100 characters or fewer.");
      }
      if (descriptionBlocked) {
        setStep(0);
        throw Error("Shorten your business description to 1,000 characters or fewer.");
      }
      const missingStreet = !form.streetAddress.trim() && !canOmitStreet(form.services, form.hideAddress);
      if ((step === 1 || step === 4) && (missingStreet || !eligibleLocation(form.city, form.zip))) {
        setStep(1);
        throw Error(missingStreet ? "Enter your business street address." : areaError);
      }
      if ((step === 1 || step === 4) && form.weeklyHours !== null) {
        const error = hoursError(form.weeklyHours);
        if (error) { setStep(1); throw Error(error); }
      }
      if(step===1 && !form.neighborhood?.trim()) throw Error("Select at least one city you serve.");
      if ((step===0 || step===4) && session && !hasAccountContact(session.user.user_metadata)) {
        const data={firstName:form.firstName.trim(),lastName:form.lastName.trim(),phone:form.phone.trim()};
        if(!hasAccountContact(data)){setStep(0);throw Error("Enter your name and phone number under Private listing contact.");}
        const result=await client.auth.updateUser({data});
        if(result.error) throw Error("Your contact details could not be saved. Please try again.");
      }
      if (step >= 3 && !form.logo && !form.skipLogo) {
        setStep(3);
        throw Error("Upload a logo or headshot, or select “No logo at the moment.”");
      }
      if(step<4){await checkpoint(step+1);setStep(step+1);window.scrollTo({top:0,behavior:"smooth"});return}
      const saved=await api("owner", {...form, ...(!media ? {gallery:[]} : {}), newsletter});
      setForm(null);
      await refresh();
      if(paidSignup){await openCheckout(saved.id);return}
      setMsg("Listing submitted for review.");
    });
  }
  async function beginPaid(fields:Draft, next:number) {
    if (!eligibleLocation(fields.city,fields.zip)) throw Error(areaError);
    const savedStep = progress.find(p => p.listing_id === fields.listingId)?.step;
    await checkpoint(fields.id ? savedStep ?? next : next,{...fields,tier:"paid"});
    if (!fields.id) {
      await api("owner",{action:"reserve",id:fields.listingId,name:fields.name,firstName:fields.firstName,lastName:fields.lastName,city:fields.city,zip:fields.zip});
    }
    await openCheckout(fields.listingId);
  }
  async function checkpoint(next:number, fields=form){
    await api("progress",{listingId:form.listingId,step:next,fields});
    setProgress(old=>[{listing_id:form.listingId,step:next,fields},...old.filter(p=>p.listing_id!==form.listingId)]);
  }
  const status = <p aria-live="polite">{msg}</p>;
  if (!client)
    return <p>Directory signup is being set up. Please check back soon.</p>;
  if (!session)
    return (
      <SignupCard tier={signupTier} {...{client,signin,setSignin,sent,setSent,email,setEmail,googleEnabled,busy,account,setAccount,status,setMsg,run}}
        register={password=>api("login",{email,account,password,tier:signupTier || "free"})}/>
    );
  if (loaded && !new URLSearchParams(location.search).has("payment") && !rows.some(r=>r.contact.onboarding) && !form && !signupTier && !hasAccountContact(session.user.user_metadata)) return <CompleteAccount user={session.user} client={client}/>;
  if(!loaded || (signupTier && !form))return <>{status}<p>Loading your listings…</p><button onClick={()=>location.reload()}>Reload</button></>;
  return (
    <>
      {!form && !checkout && status}
      <header className={form || checkout ? undefined : "account-masthead"}>
        <div>
          <h1>{checkout ? "Listing checkout" : form ? (media ? "Build your paid listing" : "Build your free listing") : "My account"}</h1>
          <p className="account-identity"><span className="sr-only">Signed in as </span>{session.user.email}</p>
        </div>
        <nav className="account-utilities" aria-label="Account settings">
          <a href="/account/profile">My profile</a>
          <button disabled={busy} onClick={() => run(async () => {
            const {error} = await client.auth.signOut();
            if(error) throw error;
          })}>Sign out</button>
        </nav>
      </header>
      {checkout ? (
        <section className="checkout-handoff" aria-label="Listing payment">
          <p>Your listing is saved.</p>
          {checkout.confirming && <p role="status">Checking your payment with Stripe…</p>}
          {checkout.waiting && <p role="status">{msg || "We’re waiting for Stripe to confirm your payment."} You can check again without making another payment.</p>}
          {busy && <p role="status">Opening Stripe Checkout…</p>}
          {msg && !checkout.waiting && <p role="alert" className="wizard-error">{msg}</p>}
          <div className="submission-actions">
            {checkout.waiting ? <button className="primary-action" onClick={() => window.location.reload()}>Check payment status</button>
              : checkout.confirming ? null : checkout.url ? <a className="button button-orange" href={checkout.url}>Open Stripe Checkout</a>
              : !busy && <button className="primary-action" onClick={() => run(() => openCheckout(checkout.id, checkout.purpose))}>Continue to checkout</button>}
            {(checkout.waiting || checkout.confirming) ? <a className="button" href="/account">Back to my listings</a>
              : !busy && <button type="button" onClick={() => run(async () => { await refresh(); setCheckout(null); })}>Back to my listings</button>}
          </div>
        </section>
      ) : !form ? (
        <div className="account-workspace">
          {(accountAdmin(session.user) || canOpenQueue) &&
            <aside className="account-tools">
              <h2>Administration</h2>
              {accountAdmin(session.user) && <a className="account-admin-action" href="/admin/people"><span>Manage people</span><span aria-hidden="true">→</span></a>}
              {accountAdmin(session.user) && <a className="account-assignment-link" href="/admin/interviews">Interview studio</a>}
              {canOpenQueue && <ApprovalNotifications key={session.user.id} session={session} refreshKey={refreshKey} />}
            </aside>}
          <section className="account-submissions" aria-labelledby="my-submissions">
            <div className="account-submissions-heading">
              <h2 id="my-submissions">My submissions</h2>
              {session.user.app_metadata.approved_author && <a className="account-assignment-link" href="/assignments">My assignments</a>}
            </div>
            <section id="deals" className="owner-submissions-section" aria-labelledby="member-deals">
              <div className="owner-section-heading"><h3 id="member-deals">Deals</h3><a className="text-link" href="/deals">Browse Gwinnett Deals</a></div>
              <DirectoryUpgradeNotice listings={rows} busy={busy} onUpgrade={id=>run(()=>openCheckout(id))}/>
              {rows.filter(r => !r.deletion_due_at && hasActiveDirectoryPlan(r.premium_until)).map(r =>
                r.contact.onboarding ? <div key={r.id}><p>Finish your listing for {r.draft.name} to create your first deal.</p><button onClick={()=>edit(r)}>Finish your listing</button></div> :
                <MemberDeal key={r.id + "-" + r.revision} row={r} uploadImage={async file => {
                    const {display} = await prepareDirectoryImage(file,"deal");
                    const data = new FormData();
                    data.append("file",display,"offer.webp");
                    return (await api("upload",data)).url;
                  }} onSave={async deal => {
                    await api("owner", {action:"saveDeal", id:r.id, revision:r.revision, deal});
                    await refresh();
                    setMsg("Deal changes submitted for review.");
                  }}/>)}
            </section>
            <section className="owner-submissions-section" aria-labelledby="directory-submissions">
              <div className="owner-section-heading">
                <h3 id="directory-submissions">Directory listings</h3>
                <div className="owner-section-controls">
                  <button className="primary-action" onClick={() => edit()}>Add a listing</button>
                  <button disabled={busy} onClick={() => run(refresh)}>Refresh status</button>
                </div>
              </div>
              {!rows.length && !progress.length && <p className="submission-status">No directory listings yet.</p>}
              {progress.filter(p=>!rows.some(r=>r.id===p.listing_id)).map(p=><article key={p.listing_id}>
                <OwnerListingHeading data={p.fields} />
                <Completion completed={p.step+1}/><p>Next up: {sections[p.step]}</p><button onClick={()=>resume(p)}>Continue listing</button>
              </article>)}
              {rows.map((r) => (
                <article key={r.id}>
                  <OwnerListingHeading data={r.draft} href={r.profilePath} verified={!!r.profilePath && hasActiveDirectoryPlan(r.premium_until)} status={r.contact.onboarding ? "Listing in progress" : labels[r.status]} />
                  {!r.contact.onboarding && r.status==="unpaid" && r.contact.tier==="paid" && !hasActiveDirectoryPlan(r.premium_until) && <button disabled={busy} onClick={()=>run(()=>openCheckout(r.id))}>Continue paid signup · $12/year</button>}
                  {!r.contact.onboarding && r.status==="unpaid"&&<Completion completed={sections.length+1}/>}
                  {r.billing && r.premium_until && <p>Paid listing through {new Date(r.premium_until).toLocaleDateString("en-US")}</p>}
                  {r.billing && <button disabled={busy} onClick={()=>run(()=>openCheckout(r.id, "billing"))}>Manage billing</button>}
                  {r.review_note && <p>{r.review_note}</p>}
                  {r.deletion_due_at && <p>Hidden from the directory. Scheduled for deletion by {dueDate(r.deletion_due_at)}.</p>}
                  <div className="owner-listing-actions">
                    {r.deletion_due_at ? (
                      <button disabled={busy} onClick={() => run(async () => {
                        await api("deletion", {id:r.id, action:"cancel"}); await refresh();
                      })}>Cancel deletion request</button>
                    ) : (
                      <>
                        <div className="owner-listing-links">
                          {r.profilePath && <a className="button button-orange" href={r.profilePath}>View public profile</a>}
                          <button onClick={() => edit(r)}>{r.contact.onboarding ? hasActiveDirectoryPlan(r.premium_until) ? "Finish your listing" : "Continue to checkout" : "Edit listing"}</button>
                          {canUpgradeDirectoryListing(r) && (
                            <button disabled={busy} onClick={() => run(() => openCheckout(r.id))}>Upgrade · $12/year</button>
                          )}
                        </div>
                        <button className="request-deletion" disabled={busy} onClick={() => {
                          if (window.confirm("Request deletion of " + r.draft.name + "? The profile will be hidden now. Any annual renewal will be canceled. ATG can approve deletion sooner, or it will be deleted automatically after 14 days.")) {
                            run(async () => { await api("deletion", {id:r.id, action:"request"}); await refresh(); });
                          }
                        }}>Request profile deletion</button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </section>
            <MySubmissions key={session.user.id} session={session} refreshKey={refreshKey} />
          </section>
        </div>
      ) : paidSignup && (!form.id || editing?.contact.onboarding) ? (
        <form className="listing-wizard" onSubmit={e=>{e.preventDefault();run(()=>beginPaid(form,0));}}>
          <h2>Confirm your business details</h2>
          <fieldset disabled={busy}>
            {field("firstName","First name",true)}{field("lastName","Last name",true)}
            {field("name","Business name",true)}
            <p>Where is your business located? We’ll check directory eligibility before checkout.</p>
            <BusinessLocationFields city={form.city} zip={form.zip} onChange={change}/>
            <p>Advertise for $1/month, billed annually. After payment, you’ll finish your listing.</p>
            {status}<button className="primary-action">Continue to checkout · $12/year</button>
          </fieldset>
        </form>
      ) : (
        <form className="listing-wizard" onSubmit={submit}><Completion completed={step+1}/><h2>{sections[step]}</h2>
          <fieldset disabled={busy}>
            {step===4 ? (
              <>
                <p className="quiet">Here’s what neighbors will see in the directory.</p>
                <ListingPreview data={media ? form : {...form,gallery:[]}} />
                {!form.id && !paidSignup && <aside className="directory-upgrade-note" aria-labelledby="final-plan-choice">
                  <h3 id="final-plan-choice">Advertise your deal for $1 a month</h3>
                  <p>Add up to 10 photos, get priority placement and the ATG Verified check, and promote one active deal through:</p>
                  <ul className="list-disc pl-6">{dealPromotions.map(label=><li key={label}>{label}</li>)}</ul>
                  <button type="button" disabled={busy} onClick={()=>run(async()=>{
                    await beginPaid(form,4);
                  })}>Continue to checkout · $12/year</button>
                  <p>Prefer the free listing? Submit it below.</p>
                </aside>}
                {descriptionOver && <p className="description-count" data-over="true">
                  Your description exceeds 1,000 characters.{" "}
                  <button type="button" onClick={() => setStep(0)}>Edit description</button>
                </p>}

              </>
            ) : (
              <>
                {step===0&&<>
                <fieldset className="listing-type">
                  <legend>Who is this listing for?</legend>
                  <div className="listing-type-options">
                    {listingTypes.map(({ value, label, description }) => (
                      <label key={value} className="listing-type-choice">
                        <input type="radio" name="providerType" value={value} required
                          aria-labelledby={`provider-${value}-label`} aria-describedby={`provider-${value}-help`}
                          checked={form.providerType === value} onChange={() => change("providerType", value)} />
                        <span>
                          <strong id={`provider-${value}-label`}>{label}</strong>
                          <span className="listing-type-help" id={`provider-${value}-help`}>{description}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label>Public listing name (100 characters max)
                  <input required maxLength={100} value={form.name} onChange={e => change("name", e.target.value)} />
                  <small>{form.name.length} / 100 characters</small>
                </label>
                <label htmlFor="business-description">Business description
                  <textarea id="business-description" required value={form.summary}
                    aria-invalid={descriptionOver} aria-describedby="business-description-count"
                    onChange={e => change("summary", e.target.value)} />
                </label>
                <p id="business-description-count" className="description-count" data-over={descriptionOver}>
                  {descriptionCount.toLocaleString("en-US")} / {descriptionLimit.toLocaleString("en-US")} characters
                  {descriptionOver && " · Shorten your description to continue."}
                </p>
                <label>
                  Primary category
                  <select
                    required
                    value={form.category}
                    onChange={e => {
                      const category = e.target.value;
                      setForm(current => current && { ...current, category, categories: additionalCategories(category, current.categories) });
                    }}
                  >
                    <option value="">Select your primary category</option>
                    {Object.entries(categories).map(([group, items]) => (
                      <optgroup key={group} label={group}>
                        {items.map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <details className="additional-categories">
                  <summary>Additional categories <span>({form.categories.length} of {additionalCategoryLimit(form.category)})</span></summary>
                  <p className="quiet" role="status">
                    {form.categories.length > additionalCategoryLimit(form.category) ? additionalCategoryError(form.category) :
                      form.categories.length === additionalCategoryLimit(form.category) ? "Deselect a category to choose another." :
                        `Optional. Choose up to ${additionalCategoryLimit(form.category)} in addition to your primary category.`}
                  </p>
                  {Object.entries(categories).map(([group, items]) => (
                    <fieldset key={group}>
                      <legend>{group}</legend>
                      {items
                        .filter((v) => v !== form.category)
                        .map((v) => (
                          <label key={v}>
                            <input
                              type="checkbox"
                              disabled={!form.categories.includes(v) && form.categories.length >= additionalCategoryLimit(form.category)}
                              checked={form.categories.includes(v)}
                              onChange={() => toggle("categories", v)}
                            />
                            {v}
                          </label>
                        ))}
                    </fieldset>
                  ))}
                </details>
                <details open={!form.firstName||!form.lastName||!form.phone}><summary>Private listing contact</summary>
                {field("firstName", "First name", true)}
                {field("lastName", "Last name", true)}
                {field("phone", "Phone number", true, "tel")}
                <p>Email · {session.user.email}</p>
                </details>
                </>}{step===1&&<><fieldset>
                  <legend>Service options</legend>
                  {services.map((v) => (
                    <label key={v}>
                      <input
                        type="checkbox"
                        checked={form.services.includes(v)}
                        onChange={() => toggle("services", v)}
                      />
                      {v === "Mobile" ? "Mobile · I travel to customers" : v}
                    </label>
                  ))}
                </fieldset>
                <ServiceAreas value={form.neighborhood} onChange={v=>change("neighborhood",v)}/>
                {canOmitStreet(form.services, form.hideAddress) ?
                  <><p>Only your service area will appear on your profile. We use your base city and ZIP code to check eligibility.</p>
                    {field("streetAddress", "Business street address (optional)")}</> :
                  field("streetAddress", "Business street address (required)", true)}
                <BusinessLocationFields city={form.city} zip={form.zip} onChange={change} />
                <label><input type="checkbox" checked={form.hideAddress}
                  onChange={e => change("hideAddress", e.target.checked)} />Hide address on profile</label>
                <OperatingHoursFields week={form.weeklyHours} legacy={form.hours}
                  onChange={week => change("weeklyHours", week)} />
                {(form.weeklyHours || form.hours) && <button type="button"
                  onClick={() => setForm(f => f && {...f, weeklyHours: null, hours: ""})}>
                  Remove operating hours
                </button>}
                </>}{step===2&&<>
                <label><input type="checkbox" checked={form.hidePhone}
                  onChange={e => setForm(current => current && ({...current, hidePhone:e.target.checked,
                    businessPhone: current.businessPhone || current.phone}))} />Hide phone number on profile</label>
                {!form.hidePhone && field("businessPhone", "Business phone shown on profile", true, "tel")}
                {field("url","Website (optional)",false,"url")}
                <p>Your website, social profiles and booking link can appear on either plan.</p>
                {field("booking", "Booking or ordering link", false, "url")}
                <details><summary>Social profiles (optional)</summary>
                  {networks.map(({key,label})=><div key={key}>{field(key,label+" URL",false,"url")}</div>)}
                  {field("social","Other social profile",false,"url")}
                </details>
                </>}{step===3&&<><p>Upload your business logo or use a headshot so neighbors can recognize you.</p>
                {(["logo", "gallery"] as const).filter(k=>k==="logo" || media).map((k) => (
                  <section key={k} className="upload-panel">
                    <label>
                      {k === "logo"
                        ? "Upload a logo or headshot"
                        : `Photos of your work (${form.gallery.length} of ${galleryLimit})`}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        multiple={k === "gallery"}
                        disabled={k === "gallery" && form.gallery.length >= galleryLimit}
                        onChange={(e) => {
                          const files = Array.from(e.target.files ?? []);
                          if (files.length) upload(files, k);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {k === "logo" && <>
                      <small>JPG, PNG or WebP, up to 10 MB.</small>
                      {!form.logo && <label><input type="checkbox" checked={form.skipLogo} onChange={e => change("skipLogo", e.target.checked)} /> No logo at the moment</label>}
                    </>}
                    {uploadIssue?.field === k && <p role="alert" className="wizard-error">{uploadIssue.message}</p>}
                    <div className="upload-previews">{(k === "logo"
                      ? [form.logo].filter(Boolean)
                      : form.gallery
                    ).map((src, index) => (
                      <div className="upload-preview" key={src}>
                        <img
                          src={k === "gallery" ? directoryThumbnail(src) : src}
                          alt={k === "logo" ? "Uploaded logo" : "Work photo " + (index + 1)}
                          width={80}
                          height={80}
                        />
                        <button
                          type="button"
                          aria-label={k === "logo" ? "Remove logo" : "Remove work photo " + (index + 1)}
                          onClick={() =>
                            change(
                              k,
                              k === "logo"
                                ? ""
                                : form.gallery.filter((v) => v !== src),
                            )
                          }
                        >
                          Remove
                        </button>
                      </div>
                    ))}</div>
                  </section>
                ))}</>}
              </>
            )}
            {msg && <p className="wizard-error" role="alert">{msg}</p>}
            {step===4 && (!form.status || editing?.contact.onboarding) && <label><input type="checkbox" name="newsletter" value="yes"/> Email me the All Things Gwinnett newsletter.</label>}
            {step===4 && (!form.status || form.status==="unpaid") && <p className="checkout-note">{premium ? "Your annual subscription is active." : paidSignup ? "Advertise for $1/month, billed at $12 per year. Continue to Stripe to subscribe." : "Basic listings are free."} For billing or review questions, <a href="/contact">contact ATG</a>.</p>}
            <div className="wizard-actions">{step>0&&<button type="button" onClick={()=>{setMsg("");setStep(step-1)}}>Back</button>}
              <button className="primary-action" disabled={busy || descriptionBlocked || (step === 3 && !form.logo && !form.skipLogo)}>{busy ? "Saving…" : step < 4 ? "Next" : form.status && form.status !== "unpaid" ? "Submit edits for review" : paidSignup ? "Continue to checkout · $12/year" : premium ? "Submit listing for review" : "Submit free listing for review"}</button>
              <button type="button" className="text-action" onClick={()=>run(async()=>{await checkpoint(step);await refresh();setForm(null);setMsg("Draft saved. You can finish it later.")})}>Save and exit</button></div>
          </fieldset>
        </form>
      )}
    </>
  );
}
function OwnerListingHeading({data, href, status, verified = false}: {data: Partial<Draft>; href?: string | null; status?: string; verified?: boolean}) {
  const name = data.name || "New listing";
  return <header className="owner-listing-heading">
    {data.logo && <img src={data.logo} alt="" width={56} height={56} />}
    <div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h4 className="text-lg font-bold leading-tight">{href ? <a href={href}>{name}</a> : name}</h4>
        {verified && <AtgVerified />}
      </div>
      {status && <p>{status}</p>}
    </div>
  </header>;
}

function MemberDeal({row, onSave, uploadImage}: {row: Row; uploadImage: (file: File) => Promise<string>; onSave: (deal: Row["draft"]["deal"] | null) => Promise<void>}) {
  const deal = row.draft.deal;
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [image, setImage] = useState(deal?.image || "");
  const [channel, setChannel] = useState(deal?.channel || "");
  const [noEnd,setNoEnd] = useState(deal?.noEnd === true);
  const expired = deal && !deal.noEnd && deal.end && deal.end < new Date().toLocaleDateString("en-CA", {timeZone:"America/New_York"});
  async function save(value: typeof deal | null) {
    setSaving(true);
    setError("");
    try { await onSave(value); setOpen(false); }
    catch (e) { setError(e instanceof Error ? e.message : "Please try again."); }
    finally { setSaving(false); }
  }
  return <section className="directory-upgrade-note">
    <h3>{deal ? expired ? "Renew your deal" : deal.title : "Give Gwinnett neighbors a reason to visit"}</h3>
    {(!deal || expired) && <><p>Add an offer for {row.draft.name}. We share the ATG deals page in three places.</p>
      <ul className="list-disc pl-6">{dealPromotions.map(label => <li key={label}>{label}</li>)}</ul></>}
    {open ? <form onSubmit={e => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      const value = (key: string) => String(data.get(key) || "").trim();
      void save({image, channel, destination:value("destination"), start:value("start"), description:value("description"), code:value("code"), link:value("link"), title:String(data.get("title")), terms:String(data.get("terms")), noEnd, end:noEnd ? undefined : value("end")});
    }}><fieldset disabled={saving}>
      <label>Deal image (4:3)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e => {
        const file = e.currentTarget.files?.[0];
        if (!file) return;
        setError(""); setSaving(true);
        try { setImage(await uploadImage(file)); }
        catch (err) { setError(err instanceof Error ? err.message : "Upload failed."); }
        finally { setSaving(false); }
      }}/></label>
      <small>Images are center-cropped to 4:3. Keep the offer in the center.</small>
      {image && <div><img src={image} alt="Deal image preview" width={240} height={180}/><button type="button" onClick={() => setImage("")}>Remove image</button></div>}
      <label>Name of deal<input name="title" required maxLength={100} defaultValue={deal?.title}/></label>
      <label>Start date<input name="start" type="date" required defaultValue={deal?.start}/></label>
      <label>Description<textarea name="description" required maxLength={1500} defaultValue={deal?.description}/></label>
      <label>How to redeem<textarea name="terms" required maxLength={500} defaultValue={deal?.terms}/></label>
      <label><input type="checkbox" checked={noEnd} onChange={e=>setNoEnd(e.target.checked)}/> This deal has no end date</label>
      {!noEnd && <label>End date<input type="date" name="end" required defaultValue={deal?.end}/></label>}
      <label>Promo code (optional)<input name="code" maxLength={80} defaultValue={deal?.code}/></label>
      <label>Deal link (optional)<input name="link" inputMode="url" defaultValue={deal?.link}/></label>
      <label>Contact button<select value={channel} onChange={e => setChannel(e.target.value)}>
        <option value="">No contact button</option><option value="call">Call</option><option value="email">Email</option><option value="social">Reach out on social media</option>
      </select></label>
      {channel && <label key={channel}>{channel === "call" ? "Public phone number" : channel === "email" ? "Public email address" : "Social profile or messaging link"}<input name="destination" required type={channel === "email" ? "email" : channel === "call" ? "tel" : "text"} defaultValue={channel === deal?.channel ? deal.destination : ""}/></label>}
      <button className="primary-action">Submit deal for review</button>
      <button type="button" onClick={() => setOpen(false)}>Cancel</button>
      {deal && <button type="button" onClick={() => void save(null)}>End deal</button>}
    </fieldset>{error && <p role="alert">{error}</p>}</form> :
    <button onClick={() => {setImage(deal?.image || ""); setChannel(deal?.channel || ""); setNoEnd(deal?.noEnd === true); setError(""); setOpen(true);}}>{deal ? "Manage deal" : "Create a deal"}</button>}
  </section>;
}
