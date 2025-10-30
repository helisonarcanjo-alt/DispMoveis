import React, { useState, useEffect } from "react";
import { TouchableOpacity, Image } from 'react-native';

import {
  View,
  TextInput,
  Button,
  FlatList,
  Pressable,
  Text,
  Alert,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";
import * as productSchema from "../database/schemas/productSchema";
import { asc, eq, like } from "drizzle-orm";

type Data = {
  id: number;
  name: string;
};

export function Home() {
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<Data[]>([]);

  const database = useSQLiteContext();
  const db = drizzle(database, { schema: productSchema });

 
  async function fetchProducts() {
    try {
      const response = await db.query.product.findMany({
        where: like(productSchema.product.name, `%${search}%`),
        orderBy: [asc(productSchema.product.name)],
      });
      setData(response);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  }

 
  async function add() {
    if (!name.trim()) {
      Alert.alert("Erro", "Digite um nome.");
      return;
    }

    try {
      const response = await db
        .insert(productSchema.product)
        .values({ name })
        .returning();

      Alert.alert("Sucesso", `Cadastrado com ID: ${response[0].id}`);
      setName("");
      await fetchProducts();
    } catch (error) {
      console.error("Erro ao salvar:", error);
      Alert.alert("Erro", "Não foi possível salvar.");
    }
  }

 
 async function remove(id: number) {

  const product = await db.query.product.findFirst({
    where: eq(productSchema.product.id, id),
  });

  if (!product) {
    Alert.alert("Erro", "Participante não encontrado.");
    return;
  }

  Alert.alert(
    "Remover",
    `Deseja remover "${product.name}"?`,
    [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: async () => {
          try {
            await db.delete(productSchema.product).where(eq(productSchema.product.id, id));
            await fetchProducts();
          } catch (error) {
            console.error("Erro ao remover:", error);
            Alert.alert("Erro", "Não foi possível remover.");
          }
        },
      },
    ]
  );
}


  async function show(id: number) {
    try {
      const product = await db.query.product.findFirst({
        where: eq(productSchema.product.id, id),
      });

      if (product) {
        Alert.alert(`ID: ${product.id}`, `Nome: ${product.name}`);
      }
    } catch (error) {
      console.error("Erro ao exibir:", error);
    }
  }

  
  useEffect(() => {
    fetchProducts();
  }, [search]);

  return (
    <SafeAreaView style={styles.container}>
     
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Formatura</Text>
        <Text style={styles.subtitle}>Quinta, 30 de outubro de 2025.</Text>
      </View>

     
      <View style={styles.content}>
        
        <View style={styles.inputRow}>
          <TextInput
            placeholder="Nome do participante"
            style={styles.input}
            onChangeText={setName}
            value={name}
          />

          <TouchableOpacity onPress={add} style={styles.adicionar}>
            <Image
              source={require('@/assets/add-button.png')}
              style={styles.logo1}
            />
          </TouchableOpacity>
        </View>
       
      <View style={styles.titleContainer}>
        <Text style={styles.subtitle}>Participantes</Text>
      </View>

        
        

        
        <FlatList
          data={data}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.itemRow}>
             
              <Pressable
                style={styles.item}
                onPress={() => show(item.id)}
              >
                <Text style={styles.itemText}>{item.name}</Text>
              </Pressable>

              
              <TouchableOpacity
                style={styles.cancelar}
                activeOpacity={0.7}
                onPress={() => remove(item.id)}  
              >
                <Image
                  source={require('@/assets/remove.png')} 
                  style={styles.Remover}
                />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={() => (
            <Text style={styles.emptyText}>Nenhum item encontrado.</Text>
          )}
          contentContainerStyle={styles.listContent}
        />
      </View>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#221f1fff",
  },
  titleContainer: {
    backgroundColor: "#221f1fff",
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#00000000",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffffff",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    color: "#ffffffff",
    marginTop: 6,
    fontWeight: "500",
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
  },
  inputRow: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 16,
  },
  input: {
    flex: 1,                   
    height: 54,
    borderWidth: 1,
    borderRadius: 7,
    borderColor: '#999',
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    fontSize: 16,
    marginRight: 12,            
  },
  searchInput: {
    marginTop: 8,
    marginBottom: 16,
  },
  item: {
    width: "80%",
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: "#00000000",
    marginBottom: 12,
  },
  itemText: {
    fontSize: 16,
    color: "#333",
  },
  emptyText: {
    textAlign: "center",
    color: "#999",
    fontSize: 16,
    marginTop: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
    adicionar: {
      backgroundColor: '#00000000',
      padding: 14,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      height: 54,  
      paddingHorizontal: 14,
      paddingVertical: 0,
      flexDirection: 'row',
  },
  logo1: {
    width: 48,
    height: 48,
  },
  cancelar: {
    backgroundColor: '#00000000',
    padding: 14,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    height: 54,  
    paddingHorizontal: 14,
    paddingVertical: 0,
  },
  Remover: {
    width: 48,
    height: 48,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00000000',
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#00000000',
    marginBottom: 12,
    overflow: 'hidden',
  },
});