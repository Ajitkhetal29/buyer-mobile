import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { FlatList } from 'react-native';
import { Image } from 'expo-image';
import { getProductDetails } from '@/api/product';


export default function ProductDetails({ productId }) {

    const [loading, setLoading] = useState(true);
    const [product, setProduct] = useState(null);
    
    useEffect(() => {
        setLoading(true);
        getProductDetails({ productId }).then((data) => {
            if (data.success) {
                setProduct(data.product);
            }
        }).finally(() => {
            setLoading(false);
        });
    }, [productId]);


    return (


        <View style={styles.container}>

            {/* image slider with dots */}
            <View style={styles.imageSlider}>

                <FlatList
                    data={product.images}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    pagingEnabled
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) =>
                        <Image
                            source={{ uri: item.url }}
                            style={styles.image}
                        />}
                />

            </View>

            {/* product details */}
            <View style={styles.productDetails}>
                <Text style={styles.productTitle}>{product.name}</Text>
                <Text style={styles.productPrice}>{product.price}</Text>
                <Text style={styles.productDescription}>{product.description}</Text>
            </View>

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
});