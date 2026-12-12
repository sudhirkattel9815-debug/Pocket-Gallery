import React from "react";
import {Image,Pressable,StyleSheet,Text,View} from "react-native";
import type {Artwork} from "../types/artwork";
export function ArtworkCard({item,onPress,largeText}:{item:Artwork;onPress:()=>void;largeText:boolean}){
 return <Pressable accessibilityRole="button" accessibilityLabel={`${item.title}, by ${item.creator}`} onPress={onPress} style={s.card}>
 {item.imageUrl?<Image source={{uri:item.imageUrl}} style={s.image}/>:<View style={[s.image,s.empty]}><Text>Image unavailable</Text></View>}
 <Text numberOfLines={2} style={[s.title,largeText&&{fontSize:18}]}>{item.title}</Text><Text numberOfLines={1} style={[s.artist,largeText&&{fontSize:16}]}>{item.creator}</Text>
 </Pressable>
}
const s=StyleSheet.create({card:{width:"48%",marginBottom:16},image:{height:165,width:"100%",borderRadius:13,backgroundColor:"#E6E0D6"},empty:{alignItems:"center",justifyContent:"center"},title:{fontSize:15,fontWeight:"700",marginTop:8,color:"#222"},artist:{fontSize:12,color:"#666",marginTop:3}});