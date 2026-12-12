import React, {useEffect, useMemo, useState} from "react";
import {ActivityIndicator, Alert, FlatList, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View} from "react-native";
import {StatusBar} from "expo-status-bar";
import {ArtworkCard} from "./src/components/ArtworkCard";
import {searchArtworks} from "./src/api/museum";
import {initializeDatabase, listFavorites, saveFavorite, removeFavorite} from "./src/db/favorites";
import type {Artwork} from "./src/types/artwork";

type Tab = "Search"|"Saved"|"Settings";
export default function App(){
 const [tab,setTab]=useState<Tab>("Search");
 const [query,setQuery]=useState("landscape");
 const [items,setItems]=useState<Artwork[]>([]);
 const [saved,setSaved]=useState<Artwork[]>([]);
 const [selected,setSelected]=useState<Artwork|null>(null);
 const [loading,setLoading]=useState(false);
 const [moreLoading,setMoreLoading]=useState(false);
 const [error,setError]=useState("");
 const [skip,setSkip]=useState(0);
 const [hasMore,setHasMore]=useState(true);
 const [largeText,setLargeText]=useState(false);
 const [contrast,setContrast]=useState(false);
 const savedIds=useMemo(()=>new Set(saved.map(x=>x.id)),[saved]);
 const refreshSaved=async()=>{try{setSaved(await listFavorites())}catch{Alert.alert("Storage error","Saved artworks could not be loaded.")}};
 useEffect(()=>{try{initializeDatabase()}catch(e){console.warn(e)};refreshSaved();runSearch("landscape")},[]);
 async function runSearch(term=query){
  setLoading(true);setError("");setSkip(0);setHasMore(true);
  try{const data=await searchArtworks(term,0);setItems(data);setHasMore(data.length===20);setQuery(term)}
  catch{setItems([]);setError("Could not load artworks. Check your connection and try again.")}
  finally{setLoading(false)}
 }
 async function loadMore(){
  if(moreLoading||loading||!hasMore)return;
  setMoreLoading(true);
  try{const next=skip+20;const data=await searchArtworks(query,next);setItems(old=>[...old,...data]);setSkip(next);setHasMore(data.length===20)}
  catch{setError("More results could not be loaded. Please try again.")}
  finally{setMoreLoading(false)}
 }
 async function toggle(item:Artwork){
  try{if(savedIds.has(item.id))await removeFavorite(item.id);else await saveFavorite(item);await refreshSaved()}
  catch{Alert.alert("Could not update favourite","Please try again.")}
 }
 const bg=contrast?"#FFFFFF":"#F7F5F0", fg=contrast?"#000000":"#242321";
 if(selected)return <SafeAreaView style={[s.root,{backgroundColor:bg}]}><StatusBar style="dark"/>
  <Pressable onPress={()=>setSelected(null)} style={s.back}><Text style={s.link}>‹ Back to gallery</Text></Pressable>
  <ScrollView contentContainerStyle={s.detail}>
   {selected.imageUrl?<Image source={{uri:selected.imageUrl}} style={s.hero} resizeMode="contain"/>:<View style={[s.hero,s.placeholder]}><Text>Image unavailable</Text></View>}
   <Text style={[s.detailTitle,{color:fg,fontSize:largeText?29:24}]}>{selected.title}</Text>
   <Text style={[s.artist,{color:fg,fontSize:largeText?20:16}]}>{selected.creator}</Text>
   {!!selected.date&&<Text style={s.meta}>{selected.date}</Text>}
   {!!selected.medium&&<Text style={s.meta}>{selected.medium}</Text>}
   {!!selected.description&&<Text style={[s.description,{color:fg,fontSize:largeText?18:15}]}>{selected.description}</Text>}
   <Pressable accessibilityRole="button" onPress={()=>toggle(selected)} style={s.primary}><Text style={s.primaryText}>{savedIds.has(selected.id)?"♥ Saved — remove":"♡ Save to favourites"}</Text></Pressable>
   <Text style={s.meta}>Collection: Cleveland Museum of Art Open Access API.</Text>
  </ScrollView></SafeAreaView>;
 return <SafeAreaView style={[s.root,{backgroundColor:bg}]}><StatusBar style="dark"/>
  <View style={s.header}><Text style={s.brand}>POCKET GALLERY</Text><Text style={{color:fg}}>Art from the Cleveland Museum of Art</Text></View>
  {tab==="Search"&&<View style={{flex:1}}>
   <View style={s.searchRow}><TextInput value={query} onChangeText={setQuery} onSubmitEditing={()=>runSearch()} returnKeyType="search" placeholder="Search art, artist or subject" accessibilityLabel="Search artworks" style={[s.input,{fontSize:largeText?18:15}]}/>
    <Pressable onPress={()=>runSearch()} style={s.searchButton}><Text style={s.searchButtonText}>Search</Text></Pressable></View>
   {loading?<View style={s.center}><ActivityIndicator size="large"/><Text>Loading artworks…</Text></View>:
    error&&items.length===0?<View style={s.center}><Text>{error}</Text><Pressable onPress={()=>runSearch()}><Text style={s.link}>Try again</Text></Pressable></View>:
    items.length===0?<View style={s.center}><Text>No artworks found. Try another search.</Text></View>:
    <FlatList data={items} keyExtractor={x=>String(x.id)} numColumns={2} columnWrapperStyle={s.columns} contentContainerStyle={s.list}
     renderItem={({item})=><ArtworkCard item={item} largeText={largeText} onPress={()=>setSelected(item)}/>}
     onEndReached={loadMore} onEndReachedThreshold={0.5} ListFooterComponent={moreLoading?<ActivityIndicator style={{padding:16}}/>:null}/>}
  </View>}
  {tab==="Saved"&&(saved.length===0?<View style={s.center}><Text>No saved artworks yet.</Text><Text style={s.meta}>Open an artwork and save it to favourites.</Text></View>:
   <FlatList data={saved} keyExtractor={x=>String(x.id)} numColumns={2} columnWrapperStyle={s.columns} contentContainerStyle={s.list} renderItem={({item})=><ArtworkCard item={item} largeText={largeText} onPress={()=>setSelected(item)}/>}/>)}
  {tab==="Settings"&&<View style={s.settings}><Text style={[s.sectionTitle,{color:fg}]}>Accessibility</Text>
   <Pressable style={s.settingRow} onPress={()=>setLargeText(v=>!v)}><Text style={{color:fg}}>Larger text</Text><Text style={s.value}>{largeText?"On":"Off"}</Text></Pressable>
   <Pressable style={s.settingRow} onPress={()=>setContrast(v=>!v)}><Text style={{color:fg}}>High contrast</Text><Text style={s.value}>{contrast?"On":"Off"}</Text></Pressable>
   <Text style={s.meta}>These settings apply during this app session. Persistence between restarts is a future improvement.</Text>
  </View>}
  <View style={s.tabs}>{(["Search","Saved","Settings"] as Tab[]).map(t=><Pressable key={t} onPress={()=>setTab(t)} style={s.tab}><Text style={[s.tabText,tab===t&&s.active]}>{t==="Search"?"⌕":t==="Saved"?"♥":"⚙"}{"\n"}{t}</Text></Pressable>)}</View>
 </SafeAreaView>
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:"#F7F5F0"},header:{padding:18},brand:{fontSize:23,fontWeight:"900",letterSpacing:1.4,color:"#B3422D",marginBottom:4},
 searchRow:{flexDirection:"row",paddingHorizontal:16,paddingBottom:12,gap:8},input:{flex:1,minHeight:48,paddingHorizontal:13,borderWidth:1,borderColor:"#BDB7AC",borderRadius:12,backgroundColor:"#FFF",color:"#222"},
 searchButton:{backgroundColor:"#253C3A",borderRadius:12,justifyContent:"center",paddingHorizontal:15},searchButtonText:{color:"#FFF",fontWeight:"700"},
 list:{paddingHorizontal:16,paddingBottom:20},columns:{justifyContent:"space-between"},center:{flex:1,alignItems:"center",justifyContent:"center",padding:24,gap:10},
 tabs:{flexDirection:"row",borderTopWidth:1,borderColor:"#DDD6CA",backgroundColor:"#FFF",paddingVertical:8},tab:{flex:1,alignItems:"center",padding:5},tabText:{textAlign:"center",color:"#666",fontSize:12,lineHeight:18},active:{color:"#B3422D",fontWeight:"800"},
 back:{padding:16},link:{color:"#1265A8",fontWeight:"700",fontSize:16},detail:{padding:20},hero:{width:"100%",height:290,borderRadius:14,backgroundColor:"#E6E0D6"},placeholder:{alignItems:"center",justifyContent:"center"},
 detailTitle:{fontSize:24,fontWeight:"800",marginTop:18},artist:{fontSize:16,marginTop:6},meta:{color:"#666",fontSize:12,marginTop:10},description:{fontSize:15,lineHeight:23,marginTop:16},
 primary:{backgroundColor:"#253C3A",padding:16,borderRadius:12,alignItems:"center",marginTop:20},primaryText:{color:"#FFF",fontWeight:"800",fontSize:16},
 settings:{padding:20,gap:14},sectionTitle:{fontSize:24,fontWeight:"800"},settingRow:{backgroundColor:"#FFF",borderRadius:12,padding:18,flexDirection:"row",justifyContent:"space-between"},value:{color:"#B3422D",fontWeight:"800"}
});