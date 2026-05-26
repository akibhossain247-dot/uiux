import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Platform,
  Animated, Easing, useWindowDimensions
} from 'react-native';
import { useScrollReveal } from '@/shared/hooks/useScrollReveal';

const C = {
  gold:    '#C9A227',
  goldDim: 'rgba(201,162,39,0.08)',
  goldMid: 'rgba(201,162,39,0.22)',
  navy:    '#060f1e',
  white:   '#FFFFFF',
  muted:   '#3d5a75',
  border:  'rgba(255,255,255,0.055)',
};

const CARDS = [
  { num: '01', title: 'Singapore-Based & Trusted',
    desc: "Fully ACRA-registered under Singapore's robust regulatory framework with complete transparency and corporate governance." },
  { num: '02', title: 'Dual Expertise',
    desc: 'Unique combination of construction excellence and management consultancy under one roof — delivering holistic, integrated solutions.' },
  { num: '03', title: 'Fresh Thinking',
    desc: 'As a newly incorporated company, we bring modern methodologies, agile approaches, and innovative thinking to every engagement.' },
  { num: '04', title: 'Client-First Culture',
    desc: 'Every project, every engagement, every interaction — guided by an unwavering commitment to client success and satisfaction.' },
  { num: '05', title: 'Quality & Compliance',
    desc: 'Rigorous quality standards, BCA-aligned practices, and strict adherence to all safety and MOM regulatory requirements.' },
  { num: '06', title: 'Agile & Responsive',
    desc: 'Fast decision-making, flexible engagement models, and the ability to rapidly respond to evolving project requirements and client needs.' },
];

function useReveal(delay = 0) {
  const opacity  = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(22)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity,    { toValue: 1, duration: 700, delay, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 700, delay, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, []);
  return { opacity, transform: [{ translateY }] };
}

function Card({ num, title, desc, delay }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 701;
  const isTablet = width >= 701 && width < 960;

  const reveal = useReveal(delay);
  const hovered = useRef(new Animated.Value(0)).current;
  const barWidth = useRef(new Animated.Value(20)).current;
  const topBarScale = useRef(new Animated.Value(0)).current;
  const cornerOpacity = useRef(new Animated.Value(0)).current;
  const numColor = hovered.interpolate({ inputRange:[0,1], outputRange:['rgba(255,255,255,0.04)','rgba(201,162,39,0.22)'] });
  const titleColor = hovered.interpolate({ inputRange:[0,1], outputRange:['#FFFFFF','#C9A227'] });
  const bgColor = hovered.interpolate({ inputRange:[0,1], outputRange:['rgba(255,255,255,0.018)','rgba(201,162,39,0.05)'] });
  const borderColor = hovered.interpolate({ inputRange:[0,1], outputRange:['rgba(255,255,255,0.055)','rgba(201,162,39,0.3)'] });

  const onIn = () => {
    Animated.parallel([
      Animated.timing(hovered,      { toValue:1, duration:350, useNativeDriver:false }),
      Animated.timing(barWidth,     { toValue:48, duration:350, useNativeDriver:false }),
      Animated.timing(topBarScale,  { toValue:1, duration:400, easing:Easing.out(Easing.quad), useNativeDriver:true }),
      Animated.timing(cornerOpacity,{ toValue:1, duration:400, useNativeDriver:true }),
    ]).start();
  };
  const onOut = () => {
    Animated.parallel([
      Animated.timing(hovered,      { toValue:0, duration:350, useNativeDriver:false }),
      Animated.timing(barWidth,     { toValue:20, duration:350, useNativeDriver:false }),
      Animated.timing(topBarScale,  { toValue:0, duration:300, useNativeDriver:true }),
      Animated.timing(cornerOpacity,{ toValue:0, duration:300, useNativeDriver:true }),
    ]).start();
  };

  const cardW = isMobile ? '100%' : isTablet ? '50%' : '33.333%';

  return (
    <Animated.View
      style={[styles.card, { width: cardW, opacity: reveal.opacity, transform: reveal.transform,
        backgroundColor: bgColor, borderColor }]}
      {...(Platform.OS === 'web' ? { onMouseEnter: onIn, onMouseLeave: onOut } : {})}
    >
      {/* Top accent bar */}
      <Animated.View style={[styles.topBar, { transform:[{ scaleX: topBarScale }] }]} />

      {/* Corner marks */}
      <Animated.View style={[styles.cornerTL, { opacity: cornerOpacity }]} />
      <Animated.View style={[styles.cornerBR, { opacity: cornerOpacity }]} />

      {/* Content */}
      <View style={[styles.cardInner, {
        paddingVertical: isMobile ? 24 : 36,
        paddingHorizontal: isMobile ? 18 : 30,
      }]}>
        <Animated.Text style={[styles.num, {
          color: numColor,
          fontSize: isMobile ? 56 : 72,
          lineHeight: isMobile ? 56 : 72,
        }]}>{num}</Animated.Text>
        <Animated.Text style={[styles.cardTitle, { color: titleColor }]}>{title}</Animated.Text>
        <Animated.View style={[styles.bar, { width: barWidth }]} />
        <Text style={styles.cardDesc}>{desc}</Text>
      </View>
    </Animated.View>
  );
}

export default function WhyChooseUs() {
  const { width } = useWindowDimensions();
  const isMobile = width < 701;

  const eyebrow  = useReveal(50);
  const headline = useReveal(150);
  const subline  = useReveal(250);
  const strip    = useReveal(600);

  return (
    <View style={styles.root}>
      {/* Animated particle network — web only */}
      {Platform.OS === 'web' && <canvas id="sp-bg" style={styles.canvas} />}

      <View style={[styles.inner, {
        paddingTop: isMobile ? 48 : 64,
        paddingHorizontal: isMobile ? 16 : 28,
      }]}>
        {/* Eyebrow */}
        <Animated.View style={[styles.eyebrow, { opacity: eyebrow.opacity, transform: eyebrow.transform }]}>
          <View style={styles.eline} />
          <Text style={styles.etxt}>Why Choose Us</Text>
          <View style={styles.eline} />
        </Animated.View>

        {/* Headline */}
        <Animated.Text style={[styles.headline, {
          fontSize: isMobile ? 38 : width < 960 ? 52 : 72,
          lineHeight: isMobile ? 38 : width < 960 ? 52 : 68,
          opacity: headline.opacity, transform: headline.transform
        }]}>
          The <Text style={styles.headlineGold}>S&P{'\n'}Advantage</Text>
        </Animated.Text>

        {/* Sub */}
        <Animated.Text style={[styles.subline, { opacity: subline.opacity, transform: subline.transform }]}>
          Six compelling reasons our clients and partners choose S&P Group for their most important projects.
        </Animated.Text>

        {/* Grid */}
        <View style={styles.grid}>
          {CARDS.map((c, i) => (
            <Card key={i} {...c} delay={100 + i * 80} />
          ))}
        </View>

        {/* Strip */}
        <Animated.View style={[styles.strip, {
          flexDirection: isMobile ? 'column' : 'row',
          paddingVertical: isMobile ? 12 : 16,
          gap: isMobile ? 8 : 0,
          opacity: strip.opacity, transform: strip.transform,
        }]}>
          {['ACRA Registered','BCA Aligned','MOM Compliant','Singapore'].map((t, i) => (
            <React.Fragment key={i}>
              {i > 0 && !isMobile && <View style={styles.sdot} />}
              <Text style={styles.stxt}>{t}</Text>
            </React.Fragment>
          ))}
        </Animated.View>
      </View>

      {/* Particle canvas init — web only */}
      {Platform.OS === 'web' && (
        <script dangerouslySetInnerHTML={{ __html: `
          (function(){
            const c=document.getElementById('sp-bg');
            if(!c)return;
            const ctx=c.getContext('2d');
            let W,H,pts=[];
            function resize(){
              W=c.offsetWidth;H=c.offsetHeight;
              c.width=W;c.height=H;
              pts=Array.from({length:28},()=>({
                x:Math.random()*W,y:Math.random()*H,
                vx:(Math.random()-.5)*.18,vy:(Math.random()-.5)*.18,
                r:Math.random()*1.2+.3
              }));
            }
            function draw(){
              ctx.clearRect(0,0,W,H);
              for(let i=0;i<pts.length;i++){
                const p=pts[i];p.x+=p.vx;p.y+=p.vy;
                if(p.x<0||p.x>W)p.vx*=-1;
                if(p.y<0||p.y>H)p.vy*=-1;
                for(let j=i+1;j<pts.length;j++){
                  const q=pts[j],dx=p.x-q.x,dy=p.y-q.y,d=Math.sqrt(dx*dx+dy*dy);
                  if(d<160){
                    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
                    ctx.strokeStyle='rgba(201,162,39,'+(0.06*(1-d/160))+')';
                    ctx.lineWidth=.5;ctx.stroke();
                  }
                }
                ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
                ctx.fillStyle='rgba(201,162,39,0.25)';ctx.fill();
              }
              requestAnimationFrame(draw);
            }
            resize();draw();
            window.addEventListener('resize',resize);
          })();
        ` }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: C.navy,
    overflow: 'hidden',
    position: 'relative',
  },
  canvas: {
    position: 'absolute', top:0, left:0, right:0, bottom:0, width:'100%', height:'100%', zIndex:0,
  },
  inner: {
    position: 'relative', zIndex: 1,
  },

  eyebrow: { flexDirection:'row', alignItems:'center', justifyContent:'center', marginBottom:8 },
  eline:   { width:36, height:1, backgroundColor: C.gold },
  etxt:    { color: C.gold, fontSize:9, fontWeight:'700', letterSpacing:3.5, textTransform:'uppercase',
             marginHorizontal:14, fontFamily: Platform.OS==='web' ? "'JetBrains Mono',monospace" : 'monospace' },

  headline: {
    fontFamily: Platform.OS==='web' ? "'Cormorant Garamond',Georgia,serif" : 'serif',
    fontWeight:'700', color:'#fff',
    textAlign:'center', letterSpacing:-2, marginBottom:0,
  },
  headlineGold: { color: C.gold, fontStyle:'italic' },

  subline: {
    fontSize:11.5, color: C.muted, textAlign:'center', lineHeight:22,
    maxWidth:420, alignSelf:'center', marginBottom:48,
    fontFamily: Platform.OS==='web' ? "'JetBrains Mono',monospace" : 'monospace',
  },

  grid: { flexDirection:'row', flexWrap:'wrap' },

  card: {
    borderWidth:1, position:'relative', overflow:'hidden',
  },
  topBar: {
    position:'absolute', top:0, left:0, right:0, height:2,
    backgroundColor: C.gold, transformOrigin:'left center',
  },
  cornerTL: {
    position:'absolute', top:10, left:10, width:12, height:12,
    borderTopWidth:1, borderLeftWidth:1, borderColor:'rgba(201,162,39,0.5)',
  },
  cornerBR: {
    position:'absolute', bottom:10, right:10, width:12, height:12,
    borderBottomWidth:1, borderRightWidth:1, borderColor:'rgba(201,162,39,0.5)',
  },
  cardInner: {},

  num: {
    fontFamily: Platform.OS==='web' ? "'Cormorant Garamond',Georgia,serif" : 'serif',
    fontWeight:'700', letterSpacing:-4,
    marginBottom:6,
  },
  cardTitle: {
    fontFamily: Platform.OS==='web' ? "'JetBrains Mono',monospace" : 'monospace',
    fontSize:11.5, fontWeight:'700', letterSpacing:.8, textTransform:'uppercase', marginBottom:8,
  },
  bar: { height:1, backgroundColor: C.gold, marginBottom:12 },
  cardDesc: {
    fontSize:11.5, color: C.muted, lineHeight:22,
    fontFamily: Platform.OS==='web' ? "'JetBrains Mono',monospace" : 'monospace',
  },

  strip: {
    alignItems:'center', justifyContent:'center',
    borderTopWidth:1, borderTopColor:'rgba(201,162,39,0.1)',
    backgroundColor:'rgba(201,162,39,0.025)',
    paddingHorizontal:20,
  },
  sdot: { width:3, height:3, borderRadius:2, backgroundColor: C.gold, opacity:.4, marginHorizontal:18 },
  stxt: {
    fontSize:8.5, letterSpacing:2.8, color:'rgba(201,162,39,0.5)', textTransform:'uppercase', fontWeight:'700',
    fontFamily: Platform.OS==='web' ? "'JetBrains Mono',monospace" : 'monospace',
  },
});