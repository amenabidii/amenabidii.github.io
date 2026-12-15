const honors=[
 {result:"Fully funded",tag:"Scholarship",name:"Tomorrow’s Leaders",year:"2025",body:"Selected from more than 1,000 Tunisian applicants for a fully funded undergraduate scholarship supported by MEPI.",action:"Open the award letter",room:"campus"},
 {result:"1st place in MENA",tag:"Hackathon",name:"VeriNews",year:"2022",body:"Our fact-checking prototype took first place in MENA at Digital Innovations for Peace. I was responsible for website design and development.",action:"Launch the prototype story",room:"studio"},
 {result:"1st regionally",tag:"Academics",name:"National Baccalaureate Excellence",year:"2024",body:"I scored 18.15/20, ranked first regionally in Computer Science and 30th among 6,800 students nationally.",action:"Unfold the results sheet",room:"research"},
 {image:"par",caption:"Participatory Action Research with UNICEF Tunisie",post:"7441940176433684480",result:"400+ signatures",tag:"Research",name:"P.A.R. Kasserine",year:"2022",body:"Our 12-person research team worked with more than 240 young people. I co-led a climate petition that gathered over 400 signatures.",action:"Reassemble the field notes",room:"field"},
 {image:"fye",caption:"First Year Experience orientation at AUC",post:"7502075407463116800",result:"49 new students",tag:"Leadership",name:"First Year Experience",year:"2026",body:"I co-guided 49 incoming students at AUC, introducing university resources and helping them settle in.",action:"Open the orientation map",room:"campus"},
 {image:"finomics",caption:"Finomics stock market simulation at AUC",post:"7510346015758036992",result:"Top five · 22% return",tag:"Finance",name:"Finomics simulation",year:"2026",body:"Across ten simulated trading sessions, I managed a virtual EGP 250,000 portfolio, returned 22% and finished in the top five.",action:"Read the trading journal",room:"work"},
 {result:"15+ performances",tag:"Music",name:"AUC Musicana",year:"Campus life",body:"I performed at more than 15 university events and received recognition from AUC President Ahmad Dallal.",action:"Lift the piano lid",room:"music"},
 {"tag": "Professional", "name": "Deloitte personal branding workshop", "result": "Workshop participant", "body": "I attended Deloitte’s personal branding workshop.", "image": "deloitte", "caption": "Deloitte personal branding workshop", "room": "work"},
 {
   tag:"Recognition", name:"Honored by the Tunisian ambassador", result:"Academic distinction",
   body:"The ambassador recognized me as one of the few Tunisians who earned excellent honors in the Baccalaureate (18.15/20) and won a fully funded Tomorrow’s Leaders scholarship to study in Egypt.",
   image:"ambassador", caption:"With Tunisia’s ambassador to Egypt", room:"campus",
   story:{
     heading:"From Kasserine to Cairo",
     paragraphs:[
       "In 2024, I ranked first in my region and 30th among 6,800 students nationwide in Tunisia’s Computer Science Baccalaureate.",
       "A year later, I was selected from more than 1,000 Tunisian applicants for Tomorrow’s Leaders, a competitive undergraduate scholarship for students across the Middle East and North Africa. It brought me to the American University in Cairo to study data science."
     ],
     link:"https://www.aucegypt.edu/admissions/scholarships/tomorrows-leaders-undergraduate-program",
     label:"About Tomorrow’s Leaders at AUC"
   }
 },
 {"tag": "Community", "name": "J2R · Jeunes des 2 Rives", "result": "Two youth exchanges", "body": "I coordinated an exchange with Moroccan participants in 2023 and co-led recycling workshops with French and Tunisian participants in 2024.", "image": "j2r", "caption": "J2R · Jeunes des 2 Rives", "room": "field", "year": "2023–2024", "details": ["September 2023 · Kasserine. During an eight-day exchange with Solidarité Laïque, I facilitated workshops on citizenship, preventing gender-based violence, and how young people can take part in international solidarity projects. We also held climate-awareness sessions.", "July–August 2024 · Tunis. In a two-week environmental exchange, we worked alongside residents to turn discarded plastic into useful objects and shared recycling practices they could use at home."]},
 {"tag": "Accessibility", "name": "Election accessibility observation", "result": "10 polling centres", "body": "I observed ten polling centres in Kasserine to document barriers voters with disabilities could face during the election process.", "image": "", "caption": "Election accessibility observation", "room": "field", "year": "2023–2024", "details": ["From December 2023 to January 2024, I served as an election observer with the Organisation Tunisienne de Défense des Droits des Personnes Handicapés. My assignment focused on access to voting. I visited the centres and reported the barriers I observed to the organization."]},
 {"tag": "Accessibility", "name": "Humanity & Inclusion", "result": "8+ facilities assessed", "body": "I contributed to إدماج, an inclusion project examining access to public and private facilities in Tunisia.", "image": "", "caption": "Humanity & Inclusion", "room": "research", "year": "2023–2024", "details": ["Between December 2023 and February 2024, I visited at least eight facilities as part of a field assessment with Humanity & Inclusion. I documented obstacles people with disabilities could encounter and contributed observations and recommendations to the team’s accessibility report."]},
];
const highlights=document.querySelector("#honors-list");
for(const h of honors){
 const li=document.createElement("li"),tag=document.createElement("span");
 tag.className="award-tag "+h.tag.toLowerCase();tag.textContent=h.tag;
 const desc=document.createElement("details"),summary=document.createElement("summary"),title=document.createElement("strong"),blurb=document.createElement("span");
 const result=document.createElement("span");result.className="award-result";result.textContent=h.result;
 title.textContent=h.year?h.name+" · "+h.year:h.name;blurb.className="award-blurb";blurb.textContent=h.body;summary.append(tag,title,result,blurb);desc.append(summary);li.append(desc);if(h.image){
   const figure=document.createElement("figure"),image=document.createElement("img"),caption=document.createElement("figcaption");
   image.src="honors/"+h.image+".webp";image.alt=h.caption;image.loading="lazy";
   if(h.story){
     figure.className="recognition-story";
     const heading=document.createElement("strong");
     heading.textContent=h.story.heading;
     caption.append(heading);
     for(const text of h.story.paragraphs){
       const paragraph=document.createElement("p");
       paragraph.textContent=text;
       caption.append(paragraph);
     }
     const link=document.createElement("a");
     link.href=h.story.link;
     link.textContent=h.story.label;
     caption.append(link);
   }else caption.textContent=h.caption;
   if(h.post){
     const link=document.createElement("a");link.href="https://www.linkedin.com/feed/update/urn:li:activity:"+h.post+"/";
     link.textContent="View post";caption.append(" · ",link);
   }figure.append(image,caption);desc.append(figure);
 }
 if(h.details){
   for(const text of h.details){
     const paragraph=document.createElement("p");paragraph.textContent=text;desc.append(paragraph);
   }
   const source=document.createElement("a");source.href="https://www.linkedin.com/in/amenabidii/details/experience/";source.textContent="View my LinkedIn experience";desc.append(source);
 }
 if(h.tag==="Academics"){
   const note=document.createElement("p");note.textContent="In Tunisia’s 2024 national Computer Science baccalaureate, I earned 20/20 in algorithms and programming and 19.27/20 in information and communication technologies.";
   const link=document.createElement("a");link.href="honors/baccalaureate-redacted.pdf";link.textContent="View my certificate and marks (redacted PDF)";desc.append(note,link);
 }
 if(h.tag==="Music"||h.tag==="Scholarship"){
   const link=document.createElement("a");link.href=h.tag==="Music"?"#lab":"https://sites.google.com/aucegypt.edu/amensportfolio/home";
   link.textContent=h.tag==="Music"?"Explore the Musicana stage in the game":"Read my AUC semester portfolio";desc.append(link);
 }
 if(h.image==="par"){
   const link=document.createElement("a");link.href="#par-plan";link.textContent="Explore the research plan and focus groups";
   link.onclick=()=>{document.querySelector("#par-plan").open=true;};desc.append(link);
 }
 if(h.name==="VeriNews"){
   const exhibit=document.createElement("section");
   exhibit.innerHTML='<figure class="event-video"><video controls playsinline preload="none" poster="media/events/verinews-poster.jpg" aria-label="VeriNews hackathon retrospective" src="media/events/verinews.mp4"></video><figcaption>Our team built a prototype for checking news claims. This video looks back at our collaboration and the first-place MENA result at Digital Innovations for Peace.</figcaption></figure><details><summary>Explore the 13 prototype screens</summary><div class="event-photos"></div></details>';
   const gallery=exhibit.querySelector(".event-photos");
   for(let i=1;i<=13;i++){
     const a=document.createElement("a"),img=document.createElement("img");
     a.href="media/events/verinews-"+i+".webp";img.src=a.href;img.loading="lazy";img.alt="Open VeriNews prototype screen "+i;a.append(img);gallery.append(a);
   }
   desc.append(exhibit);
 }
 const achievement=["Scholarship","Hackathon","Academics","Recognition","Finance"].includes(h.tag);
 (achievement?highlights:document.querySelector("#activities-list")).append(li);
}
const activityStories = [
  {tag:"Leadership", match:/first year|orientation|peer moderat|\bfye\b|haitham|jana shahin/i, post:"7502075407463116800", title:"Helping a group of 49 find its feet", text:"Haitham Ahmed Aloqab, Jana Shahin and I guided 49 students during orientation for a class of over 1,400 freshmen. We ran activities, answered questions and helped the quieter students feel comfortable joining in."},
  {tag:"Finance", match:/finomics|trading simulation|broker|market simulation/i, post:"7510346015758036992", title:"When a simulated order fails", text:"In the AUC Business Association simulation, participants moved prices through supply and demand. Missed trades and failed orders taught me how liquidity, timing and commissions affect a decision. Sessions with NAEEM Holding, Beltone and Wadi Degla Developments brought an industry perspective to the exercise."},
  {tag:"Research", match:/unicef|activism|fieldwork|radhia|participatory action/i, post:"7441940176433684480", title:"Where my activism began", text:"Participatory Action Research with UNICEF Tunisie was my first experience working alongside professionals on a community issue. It gave me the confidence to take on more advocacy work. Radhia Louhichi helped make that first opportunity possible."}
];
for(const story of activityStories){
  const row=Array.from(document.querySelectorAll(".highlight-list > li")).find(li=>li.querySelector(".award-tag").textContent===story.tag);
  const details=document.createElement("details"),summary=document.createElement("summary"),p=document.createElement("p"),link=document.createElement("a");
  summary.textContent=story.title;p.textContent=story.text;link.textContent="Read the LinkedIn post";
  link.href="https://www.linkedin.com/feed/update/urn:li:"+ (story.post==="7429160337079345152"?"ugcPost":"activity")+":"+story.post+"/";
  details.append(summary,p,link);row.lastElementChild.append(details);
}
// Rows without additional material are plain list entries.
for(const details of document.querySelectorAll(".highlight-list > li > details")){
 if(details.children.length===1){
   const header=document.createElement("div");header.className="activity-summary";
   header.append(...details.firstElementChild.childNodes);details.replaceWith(header);
 }
}
