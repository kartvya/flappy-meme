import { ThemedText } from '@/src/components/Text'
import Colors from '@/src/constants/color'
import { Ionicons } from '@expo/vector-icons'
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio'
import { useFocusEffect, useRouter } from 'expo-router'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
    Animated,
    Image,
    Platform,
    Share,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native'
import PagerView from 'react-native-pager-view'

export const AVATARS = [
    {
        name: 'Hum cid se he',
        image: require('@/src/assets/avtars/acpPradhuman.png'),
        type: 1,
    },
    {
        name: 'Amma ji',
        image: require('@/src/assets/avtars/amma.png'),
        type: 2,
    },
    {
        name: 'Mc stan',
        image: require('@/src/assets/avtars/mcStan.png'),
        type: 3,
    },
    {
        name: 'Hira Thakur',
        image: require('@/src/assets/avtars/amitabBachan.png'),
        type: 4,
    }
]

const MainMenuScreen = () => {
    const router = useRouter()
    const [selectedCharacter, setSelectedCharacter] = useState(0)
    const [isSoundOn, setIsSoundOn] = useState(true)
    const bounceAnim = useRef(new Animated.Value(0)).current
    const audioPlayer = useAudioPlayer(require('@/src/assets/audio/modiBgSong.mp3'))

    useEffect(() => {
        const bounceAnimation = Animated.loop(
            Animated.sequence([
                Animated.timing(bounceAnim, {
                    toValue: -20,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(bounceAnim, {
                    toValue: 0,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        )
        bounceAnimation.start()

        return () => bounceAnimation.stop()
    }, [bounceAnim])

    useEffect(() => {
        setAudioModeAsync({
            playsInSilentMode: true,
            allowsRecording: false,
        })
    }, [])

    useFocusEffect(
        useCallback(() => {
            audioPlayer.loop = true
            if (isSoundOn) {
                audioPlayer.play()
            }

            return () => {
                audioPlayer.pause()
            }
        }, [audioPlayer, isSoundOn])
    )

    const handlePlay = () => {
        audioPlayer.pause()
        const selectedAvatar = AVATARS[selectedCharacter]
        router.push({
            pathname: '/(main)/gameScreen',
            params: {
                selectedAvatarType: selectedAvatar.type,
            }
        })
    }

    const handlePreviousCharacter = () => {
        setSelectedCharacter((prev) => (prev > 0 ? prev - 1 : AVATARS.length - 1))
    }

    const handleNextCharacter = () => {
        setSelectedCharacter((prev) => (prev < AVATARS.length - 1 ? prev + 1 : 0))
    }

    const pagerRef = useRef<PagerView>(null)

    useEffect(() => {
        if (pagerRef.current) {
            pagerRef.current.setPage(selectedCharacter)
        }
    }, [selectedCharacter])

    const handlePageSelected = (e: any) => {
        setSelectedCharacter(e.nativeEvent.position)
    }

    const handleSoundToggle = () => {
        setIsSoundOn((prev) => {
            const newState = !prev
            if (newState) {
                audioPlayer.play()
            } else {
                audioPlayer.pause()
            }
            return newState
        })
    }

    const handleShare = async () => {
        try {
            await Share.share({
                message: 'Check out this awesome Flappy Meme game!',
                title: 'Flappy Meme',
            })
        } catch (error) {
            console.error('Error sharing:', error)
        }
    }

    return (
        <View style={styles.container}>
            <View style={styles.titleContainer}>
                <ThemedText
                    style={styles.titleHappy}
                    fontSize={48}
                >
                    FLAPPY
                </ThemedText>
                <ThemedText
                    style={styles.titleRise}
                    fontSize={48}
                >
                    MEME
                </ThemedText>
            </View>
            <View style={styles.characterContainer}>
                <TouchableOpacity
                    style={styles.arrowButton}
                    onPress={handlePreviousCharacter}
                    activeOpacity={0.7}
                >
                    <Ionicons name="chevron-back" size={32} color={Colors.white} />
                </TouchableOpacity>
                <View style={styles.characterDisplay}>
                    <PagerView
                        ref={pagerRef}
                        style={styles.pagerView}
                        initialPage={0}
                        onPageSelected={handlePageSelected}
                    >
                        {AVATARS.map((avatar, index) => (
                            <Animated.View
                                key={`avatar-${index}`}
                                style={[
                                    styles.carouselItem,
                                    {
                                        transform: [{ translateY: bounceAnim }]
                                    }
                                ]}
                            >
                                <View style={styles.character}>
                                    <Image source={avatar.image} style={styles.characterImage} />
                                </View>
                                <ThemedText style={styles.characterName} fontSize={16}>{avatar.name}</ThemedText>
                            </Animated.View>
                        ))}
                    </PagerView>
                </View>
                <TouchableOpacity
                    style={styles.arrowButton}
                    onPress={handleNextCharacter}
                    activeOpacity={0.7}
                >
                    <Ionicons name="chevron-forward" size={32} color={Colors.white} />
                </TouchableOpacity>
            </View>
            <View>
                <TouchableOpacity
                    style={styles.playButton}
                    onPress={handlePlay}
                    activeOpacity={0.7}
                >
                    <Ionicons name="play" size={48} color={Colors.white} />
                </TouchableOpacity>
                <View style={{ height: 20 }} />
                <View style={styles.footerContainer}>
                <TouchableOpacity
                    style={styles.footerButton}
                    onPress={handleSoundToggle}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name={isSoundOn ? "volume-high" : "volume-mute"}
                        size={24}
                        color={Colors.white}
                    />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.footerButton}
                    onPress={handleShare}
                    activeOpacity={0.7}
                >
                    <Ionicons name="share-social" size={24} color={Colors.white} />
                </TouchableOpacity>
                </View>
            </View>
        </View>
    )
}

export default MainMenuScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#B2DEF0',
        paddingTop: Platform.OS === 'ios' ? 50 : 40,
    },
    titleContainer: {
        flexDirection: 'row',
        marginTop: 60,
        marginBottom: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    titleHappy: {
        color: Colors.white,
        textShadowColor: Colors.primary[300],
        textShadowOffset: { width: 3, height: 3 },
        textShadowRadius: 2,
        ...Platform.select({
            ios: {
                textShadowColor: Colors.primary[300],
                textShadowOffset: { width: 3, height: 3 },
                textShadowRadius: 2,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    titleRise: {
        color: Colors.secondary[400],
        textShadowColor: Colors.white,
        textShadowOffset: { width: 3, height: 3 },
        textShadowRadius: 2,
        marginLeft: 4,
        ...Platform.select({
            ios: {
                textShadowColor: Colors.white,
                textShadowOffset: { width: 3, height: 3 },
                textShadowRadius: 2,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    characterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 20,
        marginHorizontal: 25,
        flex: 1
    },
    arrowButton: {
        backgroundColor: Colors.pending[400],
        width: 50,
        height: 50,
        borderRadius: 12,
        borderWidth: 3,
        borderColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    characterDisplay: {
        flex: 1,
        height: 200,
    },
    pagerView: {
        flex: 1,
        width: '100%',
    },
    carouselItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    character: {
        width: 100,
        height: 120,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    playButton: {
        backgroundColor: Colors.pending[400],
        width: 120,
        height: 80,
        borderRadius: 20,
        borderWidth: 3,
        borderColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',

        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
        elevation: 6,
        alignSelf: 'center',
    },
    characterImage: {
        width: 90,
        height: 90,
        resizeMode: 'contain',
        borderRadius: 100,
    },
    characterName: {
        color: Colors.black,
        fontSize: 25,
        marginTop: 10,
    },
    footerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
        gap: 20,
    },
    footerButton: {
        backgroundColor: Colors.pending[400],
        width: 70,
        height: 60,
        borderRadius: 12,
        borderWidth: 3,
        borderColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
})