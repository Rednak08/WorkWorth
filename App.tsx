import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getEuroAreaPriceIndex, getRateToEur } from './src/services/apiService';
import { rankWishes, RankedWish, WishInput } from './src/utils/workWorthLogic';

const SAMPLE_WISHES: WishInput[] = [
  { id: '1', title: 'Noise-Canceling Headphones', priceEur: 180, urgency: 4 },
  { id: '2', title: 'Mechanical Keyboard', priceEur: 120, urgency: 5 },
  { id: '3', title: 'Weekend City Trip', priceEur: 320, urgency: 3 },
];

export default function App() {
  const hourlyRate = 12;
  const availableBalance = 250;
  const [rankedWishes, setRankedWishes] = useState<RankedWish[]>([]);
  const [usdRate, setUsdRate] = useState<string>('0.92');
  const [priceIndexInfo, setPriceIndexInfo] = useState<string>('EA HICP: loading...');

  useEffect(() => {
    setRankedWishes(rankWishes(SAMPLE_WISHES, hourlyRate, availableBalance));

    getRateToEur('USD')
      .then((res) => setUsdRate(res.rateToEur.toFixed(4)))
      .catch(() => setUsdRate('0.9200'));

    getEuroAreaPriceIndex()
      .then((res) => setPriceIndexInfo(`EA HICP (${res.period}): ${res.indexValue}%`))
      .catch(() => setPriceIndexInfo('EA HICP: fallback 2.4%'));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>WorkWorth</Text>
        <Text style={styles.subtitle}>
          Hourly rate: €{hourlyRate}/h · Balance: €{availableBalance}
        </Text>
        <Text style={styles.meta}>
          1 USD ≈ {usdRate} EUR · {priceIndexInfo}
        </Text>

        {rankedWishes.map((wish, index) => (
          <View key={wish.id} style={styles.card}>
            <Text style={styles.cardTitle}>
              #{index + 1} {wish.title}
            </Text>
            <Text style={styles.cardDetail}>
              €{wish.priceEur} · {wish.hoursRequired}h of work · Score {wish.priorityScore}
            </Text>
            <Text style={styles.badge}>
              {wish.canAffordNow ? 'Affordable now' : 'Save up more'}
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700', color: '#0F172A' },
  subtitle: { fontSize: 15, color: '#334155' },
  meta: { fontSize: 13, color: '#64748B', marginBottom: 8 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#0F172A' },
  cardDetail: { fontSize: 14, color: '#475569' },
  badge: { fontSize: 12, fontWeight: '600', color: '#2563EB', marginTop: 4 },
});
