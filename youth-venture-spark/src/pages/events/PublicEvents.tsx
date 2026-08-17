import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { SurveyModal } from "@/components/yerh/SurveyModal";
import { useProgress } from "@/app/progress-context";
import {
  EVENTS,
  MENTORS,
  PROJECTS,
  DEFAULT_PRE_SURVEY,
  DEFAULT_POST_SURVEY,
  type EventItem,
} from "@/app/mock-data";
import {
  Calendar as CalendarIcon,
  MapPin,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Video,
  ChevronDown,
  ChevronUp,
  CalendarCheck,
  CalendarDays
} from "lucide-react";
import { DynamicActionButton } from "@/components/shared/DynamicActionButton";

// Simple Calendar Component
const MiniCalendar = ({ selectedDate, onSelect }: { selectedDate: Date | null, onSelect: (date: Date | null) => void }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 5)); // Start around June 2026 based on mock data
  
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <div className="bg-white rounded-3xl border border-border/60 shadow-sm p-6 w-full">
      <div className="flex justify-between items-center mb-6">
        <button onClick={prevMonth} className="size-8 flex items-center justify-center hover:bg-navy/10 hover:text-navy rounded-full transition-colors text-navy-foreground">&lt;</button>
        <span className="font-display font-bold text-navy text-lg">{monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}</span>
        <button onClick={nextMonth} className="size-8 flex items-center justify-center hover:bg-navy/10 hover:text-navy rounded-full transition-colors text-navy-foreground">&gt;</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-3">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <div key={d}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i + 1);
          const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
          return (
            <button
              key={i}
              onClick={() => onSelect(date)}
              className={`group relative aspect-square rounded-full flex items-center justify-center text-sm font-medium transition-all hover:bg-navy/10 hover:text-navy ${isSelected ? 'bg-navy text-white font-bold shadow-md hover:bg-navy hover:text-white scale-110' : 'text-navy/70'}`}
            >
              {i + 1}
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-navy text-white text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-sm whitespace-nowrap z-50">
                Click to filter
              </span>
            </button>
          )
        })}
      </div>
      {selectedDate && (
        <button onClick={() => onSelect(null)} className="w-full mt-6 text-xs font-bold text-muted-foreground hover:text-navy transition-colors text-center uppercase tracking-widest">
          Clear Filter
        </button>
      )}
    </div>
  )
}

// Date parsing for string ranges
function isDateInEventRange(selectedDate: Date | null, dateString: string): boolean {
  if (!selectedDate) return true; 
  
  const cleanStr = dateString.replace(/,/g, '');
  const parts = cleanStr.split(" ");
  const targetTime = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate()).getTime();

  if (parts.includes("–") || parts.includes("-")) {
    const year = parts[parts.length - 1];
    let startMonth, startDay, endMonth, endDay;
    
    if (parts.length === 6) { // "Jun 24 – Jul 19 2026"
      startMonth = parts[0]; startDay = parts[1];
      endMonth = parts[3]; endDay = parts[4];
    } else if (parts.length === 5) { // "Jun 24 – 26 2026"
      startMonth = parts[0]; startDay = parts[1];
      endMonth = parts[0]; endDay = parts[3];
    }
    
    if (startMonth && startDay && endMonth && endDay) {
       const start = new Date(`${startMonth} ${startDay}, ${year}`).getTime();
       const end = new Date(`${endMonth} ${endDay}, ${year}`).getTime();
       return targetTime >= start && targetTime <= end;
    }
  } else {
    // Single date: "Aug 14 2026"
    const eventDate = new Date(cleanStr).getTime();
    return targetTime === eventDate;
  }
  return true; 
}


export default function PublicEvents() {
  const navigate = useNavigate();
  const {
    data,
    registerEvent,
    unregisterEvent,
    markAttended,
    submitEventFeedback,
    submitEventPreSurvey,
    submitEventPostSurvey,
    getCertificatesFor,
    isProjectFeatured,
  } = useProgress();

  const [surveyEvent, setSurveyEvent] = useState<{
    event: EventItem;
    stage: "pre" | "post";
  } | null>(null);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(2);

  const featuredProjects = PROJECTS.filter((p) => p.featured || isProjectFeatured(p.id));

  const filteredEvents = EVENTS.filter(e => isDateInEventRange(selectedDate, e.date));
  const displayedEvents = filteredEvents.slice(0, visibleCount);

  const handlePublicBook = (eventId: number) => {
    toast.info("Please sign in or register to book a spot for this event!");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative w-full h-[40vh] min-h-[350px] flex items-center justify-center overflow-hidden shadow-lg">
        <div className="absolute inset-0 z-0 bg-navy/80">
          <img 
            src="https://images.unsplash.com/photo-1543269865-cbf427effbad?w=1600&q=80" 
            alt="Events Hero" 
            className="w-full h-full object-cover opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy to-transparent opacity-80" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-8">
          <h1 className="font-display text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Grow Your Network & Skills with Our Events
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto font-medium">
            Join bootcamps, summits, demo days, and exhibitions. Connect with founders at every stage of their journey.
          </p>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 md:px-8 py-12">
      {surveyEvent && (
        <SurveyModal
          open={!!surveyEvent}
          onOpenChange={(open) => !open && setSurveyEvent(null)}
          title={surveyEvent.stage === "pre" ? "Event Booking" : "Event Feedback"}
          description={
            surveyEvent.stage === "pre"
              ? "We need a few details to secure your spot."
              : "Help us improve future events by sharing your experience."
          }
          questions={
            (surveyEvent.stage === "pre"
              ? surveyEvent.event.preSurvey
              : surveyEvent.event.postSurvey) ??
            (surveyEvent.stage === "pre" ? DEFAULT_PRE_SURVEY : DEFAULT_POST_SURVEY)
          }
          onSubmit={(answers) => {
            const ev = surveyEvent.event;
            if (surveyEvent.stage === "pre") {
              submitEventPreSurvey(ev.id, answers);
              registerEvent(ev);
              toast.success("Booking Confirmed!", { description: `You're all set for ${ev.name}.` });
            } else {
              submitEventPostSurvey(ev.id, answers);
              submitEventFeedback(ev);
              toast.success("Feedback Submitted", {
                description: "Your certificate is now available.",
              });
            }
          }}
        />
      )}

      <div className="grid lg:grid-cols-[1fr_350px] gap-8 max-w-7xl mx-auto mb-20">
        
        {/* Main Events Column */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-bold text-3xl text-navy">
              {selectedDate ? `Events on ${selectedDate.toDateString()}` : "All Events"}
            </h2>
            <div className="flex gap-2">
              <Pill tone="navy">{filteredEvents.length} events</Pill>
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-border/60 p-12 text-center flex flex-col items-center justify-center min-h-[350px] shadow-sm">
              <CalendarDays className="size-16 text-muted-foreground/30 mb-6" />
              <h3 className="font-display font-bold text-2xl text-navy">No Events Found</h3>
              <p className="text-muted-foreground mt-3 max-w-sm mx-auto">
                There are no events scheduled for this specific date. Try selecting another date or clearing the filter.
              </p>
              <Button onClick={() => setSelectedDate(null)} variant="outline" className="mt-8 rounded-full font-bold px-8 h-12 border-navy/20 hover:bg-navy/5 text-navy">
                View All Events
              </Button>
            </div>
          ) : (
            displayedEvents.map((e) => {
              const es = data.events[e.id] ?? {
                registered: false,
                attended: false,
                feedbackSubmitted: false,
              };
              const certificate = getCertificatesFor("Bootcamp", e.id)[0];
              const facilitator = MENTORS.find((m) => m.id === e.facilitatorId);
              const isExpanded = expandedEventId === e.id;

              return (
                <div key={e.id} className={`bg-white rounded-3xl border transition-all duration-500 ease-in-out overflow-hidden ${isExpanded ? 'shadow-lg border-navy/20 ring-1 ring-navy/5 -translate-y-1' : 'border-border/60 shadow-sm hover:border-navy/30 hover:shadow-md'}`}>
                  <div className="flex flex-col md:flex-row">
                    
                    {/* Image Area */}
                    <div className="md:w-72 h-56 md:h-auto shrink-0 relative overflow-hidden bg-muted m-2 rounded-[1.5rem]">
                      <img 
                        src={`https://images.unsplash.com/photo-${e.id === 'e1' ? '1540575467063-178a50c2df87' : e.id === 'e2' ? '1515187029135-18ee286d815b' : '1531206715517-5c0ba140b2b8'}?w=600&q=80`} 
                        alt={e.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 p-6 md:p-8 flex flex-col">
                      <div className="flex justify-between items-start mb-4">
                        <Pill tone="gold" className="text-[10px] uppercase tracking-wider">{e.type}</Pill>
                        {es.registered && (
                          <Pill tone="navy" className="text-[10px] uppercase tracking-wider bg-navy text-white">Booked</Pill>
                        )}
                      </div>
                      
                      <h3 className="font-display font-bold text-3xl text-navy mb-3 leading-tight">
                        {e.name}
                      </h3>
                      
                      <p className="text-muted-foreground text-sm line-clamp-2 mb-6 font-medium">
                        {e.description}
                      </p>

                      <div className="grid grid-cols-2 gap-4 mt-auto mb-8">
                        <div>
                          <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Date</div>
                          <div className="text-sm font-bold text-navy flex items-center gap-1.5">
                            <CalendarIcon size={14} className="text-gold" /> {e.date}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Location</div>
                          <div className="text-sm font-bold text-navy flex items-center gap-1.5 truncate pr-4">
                            <MapPin size={14} className="text-gold shrink-0" /> {e.location}
                          </div>
                        </div>
                      </div>

                      {/* Action Bar */}
                      <div className="flex flex-wrap items-center gap-3">
                        
                        {es.registered && !es.attended && e.meetingLink && (
                          <a href={e.meetingLink} target="_blank" rel="noreferrer" className="flex-1">
                            <DynamicActionButton className="w-full h-12 bg-navy text-white font-bold rounded-full hover:bg-navy/90 shadow-md">
                              <Video className="size-4 mr-2" /> Join Event
                            </DynamicActionButton>
                          </a>
                        )}

                        {certificate ? (
                          <Link to={`/certificates/${certificate.id}`} className="flex-1">
                            <DynamicActionButton className="w-full h-12 bg-gold text-navy font-bold rounded-full hover:bg-gold/90 shadow-md">
                              <Award className="size-4 mr-2" /> View Certificate
                            </DynamicActionButton>
                          </Link>
                        ) : es.attended ? (
                          <DynamicActionButton
                            className="flex-1 h-12 bg-navy text-white font-bold rounded-full hover:bg-navy/90 shadow-md"
                            onClick={() => setSurveyEvent({ event: e, stage: "post" })}
                          >
                            <ClipboardCheck className="size-4 mr-2" /> Submit Feedback
                          </DynamicActionButton>
                        ) : es.registered ? (
                          <div className="flex-1 flex gap-2">
                            <DynamicActionButton
                              className="flex-1 h-12 bg-gold text-navy font-bold rounded-full hover:bg-gold/90 shadow-md"
                              onClick={() => {
                                markAttended(e);
                                toast.success("Attendance Recorded");
                              }}
                            >
                              <CheckCircle2 className="size-4 mr-2" /> Check In
                            </DynamicActionButton>
                            <Button
                              variant="outline"
                              className="h-12 px-6 rounded-full border-border/60 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors font-bold"
                              onClick={() => unregisterEvent(e.id)}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <DynamicActionButton
                            className="flex-1 h-12 bg-navy text-white font-bold rounded-full hover:bg-navy/90 shadow-md"
                            onClick={() => handlePublicBook(Number(e.id))}
                          >
                            Book Spot
                          </DynamicActionButton>
                        )}

                        <Button 
                          variant="ghost" 
                          className="h-12 px-6 rounded-full font-bold text-navy hover:bg-surface transition-colors border border-transparent hover:border-border/60"
                          onClick={() => setExpandedEventId(isExpanded ? null : e.id)}
                        >
                          See Details <ChevronDown className={`size-4 ml-1 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                        </Button>
                      </div>

                    </div>
                  </div>

                  {/* Expandable Details Section */}
                  <div className={`grid transition-all duration-500 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                    <div className="overflow-hidden">
                      <div className="p-6 md:p-8 md:pl-[320px] bg-surface/50 border-t border-border/40">
                        <h4 className="font-bold text-navy mb-2">About this event</h4>
                        <p className="text-muted-foreground text-sm leading-relaxed mb-8">
                          {e.description} Join us for an engaging session designed to equip you with the practical skills and networks needed to scale your venture. Whether you are an early-stage founder or looking to optimize operations, this event provides direct access to expert insights and a community of driven innovators.
                        </p>
                        
                        <div className="grid sm:grid-cols-2 gap-8">
                          <div>
                            <h4 className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-3">Facilitator</h4>
                            {facilitator ? (
                              <div className="flex items-center gap-3">
                                <div className="grid size-12 place-items-center rounded-full bg-gold/20 font-bold text-navy shadow-sm">
                                  {facilitator.name.charAt(0)}
                                </div>
                                <div>
                                  <div className="font-bold text-navy text-sm">{facilitator.name}</div>
                                  <div className="text-xs text-muted-foreground">{facilitator.role}</div>
                                </div>
                              </div>
                            ) : (
                              <div className="text-sm font-medium text-navy">TBA</div>
                            )}
                          </div>
                          <div>
                            <h4 className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-3">Availability</h4>
                            <div className="flex items-center gap-4">
                              <div className="flex-1 h-3 bg-border/50 rounded-full overflow-hidden shadow-inner">
                                <div 
                                  className="h-full bg-gold rounded-full" 
                                  style={{ width: `${Math.round((e.registered / e.spots) * 100)}%` }} 
                                />
                              </div>
                              <span className="text-xs font-bold text-navy whitespace-nowrap">
                                {e.registered}/{e.spots} booked
                              </span>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                </div>
              );
            })
          )}

          <div className="flex justify-center mt-8 mb-4">
            {visibleCount < filteredEvents.length ? (
              <Button 
                onClick={() => setVisibleCount(filteredEvents.length)}
                variant="outline" 
                className="px-8 h-12 rounded-full border-gold hover:border-gold text-navy font-bold shadow-[0_0_15px_rgba(212,175,55,0.4)] hover:shadow-[0_0_25px_rgba(212,175,55,0.6)] transition-all duration-300 bg-white hover:bg-gold/5 flex items-center gap-2"
              >
                View More <ChevronDown className="size-4" />
              </Button>
            ) : filteredEvents.length > 2 ? (
              <Button 
                onClick={() => setVisibleCount(2)}
                variant="outline" 
                className="px-8 h-12 rounded-full border-gold hover:border-gold text-navy font-bold shadow-[0_0_15px_rgba(212,175,55,0.4)] hover:shadow-[0_0_25px_rgba(212,175,55,0.6)] transition-all duration-300 bg-white hover:bg-gold/5 flex items-center gap-2"
              >
                View Less <ChevronUp className="size-4" />
              </Button>
            ) : null}
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-8">
          <div className="sticky top-28">
            <h3 className="font-display font-bold text-2xl text-navy mb-4">Filter by Date</h3>
            <MiniCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />
            
            {/* Show Featured Projects as sidebar bonus */}
            <div className="mt-10">
              <h3 className="font-display font-bold text-xl text-navy mb-4">Featured Startups</h3>
              <div className="flex flex-col gap-4">
                {featuredProjects.slice(0, 3).map(p => (
                  <div key={p.id} className="bg-white rounded-3xl border border-border/60 p-5 shadow-sm hover:border-gold/50 transition-colors group cursor-pointer">
                    <div className="text-[10px] uppercase tracking-widest text-gold font-bold mb-2">{p.stage}</div>
                    <h4 className="font-bold text-navy text-sm mb-1 group-hover:text-gold transition-colors">{p.name}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-4">{p.description}</p>
                    <Link to="/projects" className="text-xs font-bold text-navy hover:text-gold transition-colors uppercase tracking-wider">
                      View Project &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
      </main>
      <Footer />
    </div>
  );
}
