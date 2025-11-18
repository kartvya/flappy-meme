import GameOverScrOverLay from '@/src/components/GameOverScrOverLay';
import { ThemedText } from '@/src/components/Text';
import Colors from '@/src/constants/color';
import {
  Canvas,
  Group,
  Image,
  Skia,
  useImage
} from '@shopify/react-native-skia';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withSequence,
  withTiming
} from 'react-native-reanimated';

const GRAVITY = 1000;
const JUMP_FORCE = -500;

const pipeWidth = 104;
const pipeHeight = 640;

const GameScreen = () => {
  const { width, height } = useWindowDimensions();
  const router = useRouter();
  const [score, setScore] = useState(0);
  const params = useLocalSearchParams();
  const selectedAvatarType = params.selectedAvatarType ? Number(params.selectedAvatarType) : undefined;
  const frameCallbackId = useRef<number | null>(null);
  const gameOverSoundPlayed = useRef(false);

  const gameOver = useSharedValue(false);
  const [showRestartButton, setShowRestartButton] = useState(false);
  const [gameOverSoundStarted, setGameOverSoundStarted] = useState(false);
  const pipeX = useSharedValue(width);
  const isFocused = useSharedValue(true);

  const bg = useImage(require('@/src/assets/sprites/acpBg.png'));
  const bird = useImage(selectedAvatarType === 1 ? require('@/src/assets/avtars/acpPradhuman.png') : selectedAvatarType === 2 ? require('@/src/assets/avtars/amma.png') : require('@/src/assets/avtars/mcStan.png'));
  const tapSoundPlayer = useAudioPlayer(selectedAvatarType === 1 ? require('@/src/assets/audio/cidTapSound.mp3') : selectedAvatarType === 2 ? require('@/src/assets/audio/ammaTapSound.mp3') : require('@/src/assets/audio/mcStanTapAudio.mp3'));
  const gameOverSoundPlayer = useAudioPlayer(selectedAvatarType === 1 ? require('@/src/assets/audio/cidGameOverSound.mp3') : selectedAvatarType === 2 ? require('@/src/assets/audio/ammaGameOverSound.mp3') : require('@/src/assets/audio/mcStanGameOverSound.mp3'));
  const pipeBottom = useImage(require('@/src/assets/sprites/pipe-green.png'));
  const pipeTop = useImage(require('@/src/assets/sprites/pipe-green-top.png'));
  const base = useImage(require('@/src/assets/sprites/base.png'));

  const birdY = useSharedValue(height / 3);
  const birdX = width / 4;
  const birdYVelocity = useSharedValue(0);

  const pipeOffset = useSharedValue(0);
  const topPipeY = useDerivedValue(() => pipeOffset.value - 320);
  const bottomPipeY = useDerivedValue(() => height - 320 + pipeOffset.value);

  const pipesSpeed = useDerivedValue(() => {
    return interpolate(score, [0, 20], [1, 2]);
  });

  const obstacles = useDerivedValue(() => [
    // bottom pipe
    {
      x: pipeX.value,
      y: bottomPipeY.value,
      h: pipeHeight,
      w: pipeWidth,
    },
    // top pipe
    {
      x: pipeX.value,
      y: topPipeY.value,
      h: pipeHeight,
      w: pipeWidth,
    },
  ]);

  // Setup audio mode
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
    });
  }, []);

  // Listen for game over sound to finish, then show restart button
  useEffect(() => {
    if (!gameOverSoundStarted) return;

    const checkSoundStatus = setInterval(() => {
      if (!gameOverSoundPlayer.playing && gameOverSoundStarted) {
        setShowRestartButton(true);
        clearInterval(checkSoundStatus);
      }
    }, 100); // Check every 100ms

    return () => {
      clearInterval(checkSoundStatus);
    };
  }, [gameOverSoundStarted, gameOverSoundPlayer]);

  // Handle screen focus/blur
  useFocusEffect(
    useCallback(() => {
      isFocused.value = true;
      console.log(selectedAvatarType);
      moveTheMap();

      return () => {
        // Cleanup when screen loses focus
        isFocused.value = false;
        cancelAnimation(pipeX);
        cancelAnimation(birdY);
        cancelAnimation(birdYVelocity);
        cancelAnimation(pipeOffset);
        if (frameCallbackId.current !== null) {
          // Stop frame callback if it was registered
          frameCallbackId.current = null;
        }
      };
    }, [selectedAvatarType])
  );

  const moveTheMap = () => {
    pipeX.value = withSequence(
      withTiming(width, { duration: 0 }),
      withTiming(-150, {
        duration: 3000 / pipesSpeed.value,
        easing: Easing.linear,
      }),
      withTiming(width, { duration: 0 })
    );
  };

  // Scoring system
  useAnimatedReaction(
    () => pipeX.value,
    (currentValue, previousValue) => {
      if (!isFocused.value) return;

      const middle = birdX;

      // change offset for the position of the next gap
      if (previousValue && currentValue < -100 && previousValue > -100) {
        pipeOffset.value = Math.random() * 400 - 200;
        cancelAnimation(pipeX);
        runOnJS(moveTheMap)();
      }

      if (
        currentValue !== previousValue &&
        previousValue &&
        currentValue <= middle &&
        previousValue > middle
      ) {
        // do something ✨
        runOnJS(setScore)(score + 1);
      }
    }
  );

  const isPointCollidingWithRect = (point: { x: any; y: any; }, rect: { x: any; y: any; h: any; w: any; }) => {
    'worklet';
    return (
      point.x >= rect.x && // right of the left edge AND
      point.x <= rect.x + rect.w && // left of the right edge AND
      point.y >= rect.y && // below the top AND
      point.y <= rect.y + rect.h // above the bottom
    );
  };

  // Collision detection
  useAnimatedReaction(
    () => birdY.value,
    (currentValue, previousValue) => {
      if (!isFocused.value) return;

      const center = {
        x: birdX + 32,
        y: birdY.value + 24,
      };

      // Ground collision detection
      if (currentValue > height - 100 || currentValue < 0) {
        gameOver.value = true;
      }

      const isColliding = obstacles.value.some((rect) =>
        isPointCollidingWithRect(center, rect)
      );
      if (isColliding) {
        gameOver.value = true;
      }
    }
  );

  const playGameOverSound = async () => {
    if (!gameOverSoundPlayed.current) {
      gameOverSoundPlayed.current = true;
      // Stop tap sound immediately
      if (tapSoundPlayer.playing) {
        tapSoundPlayer.pause();
      }
      // Play game over sound
      if (gameOverSoundPlayer.playing) {
        gameOverSoundPlayer.pause();
      }
      await gameOverSoundPlayer.seekTo(0);
      gameOverSoundPlayer.play();
      setGameOverSoundStarted(true);
    }
  };

  useAnimatedReaction(
    () => gameOver.value,
    (currentValue, previousValue) => {
      if (currentValue && !previousValue) {
        cancelAnimation(pipeX);
        runOnJS(playGameOverSound)();
      }
    }
  );

  useFrameCallback(({ timeSincePreviousFrame: dt }) => {
    if (!dt || gameOver.value || !isFocused.value) {
      return;
    }
    birdY.value = birdY.value + (birdYVelocity.value * dt) / 1000;
    birdYVelocity.value = birdYVelocity.value + (GRAVITY * dt) / 1000;
  });

  const resetGameState = () => {
    setShowRestartButton(false);
    setGameOverSoundStarted(false);
    gameOverSoundPlayed.current = false;
  };

  const restartGame = () => {
    'worklet';
    birdY.value = height / 3;
    birdYVelocity.value = 0;
    gameOver.value = false;
    pipeX.value = width;
    runOnJS(moveTheMap)();
    runOnJS(setScore)(0);
    runOnJS(resetGameState)();
  };

  const playTapSound = async () => {
    if (tapSoundPlayer.playing) {
      tapSoundPlayer.pause();
    }
    await tapSoundPlayer.seekTo(0);
    tapSoundPlayer.play();
  };

  const gesture = Gesture.Tap().onStart(() => {
    if (gameOver.value) {
      // Don't handle tap for restart when game is over - use button instead
      return;
    }
    runOnJS(playTapSound)();
    birdYVelocity.value = JUMP_FORCE;
  });

  const birdTransform = useDerivedValue(() => {
    return [
      {
        rotate: interpolate(
          birdYVelocity.value,
          [-500, 500],
          [-0.5, 0.5],
          Extrapolation.CLAMP
        ),
      },
    ];
  });
  const birdOrigin = useDerivedValue(() => {
    return { x: width / 4 + 32, y: birdY.value + 24 };
  });

  const avatarSize = 60;
  const avatarRadius = avatarSize / 2;

  const circlePath = useDerivedValue(() => {
    const path = Skia.Path.Make();
    path.addCircle(birdX + avatarRadius, birdY.value + avatarRadius, avatarRadius);
    return path;
  });


  const handleRestart = () => {
    // Reset game state from JS thread
    birdY.value = height / 3;
    birdYVelocity.value = 0;
    gameOver.value = false;
    pipeX.value = width;
    moveTheMap();
    setScore(0);
    setShowRestartButton(false);
    setGameOverSoundStarted(false);
    gameOverSoundPlayed.current = false;
  };

  const handleQuit = () => {
    // Stop all sounds
    if (tapSoundPlayer.playing) {
      tapSoundPlayer.pause();
    }
    if (gameOverSoundPlayer.playing) {
      gameOverSoundPlayer.pause();
    }
    // Navigate back to main menu
    router.back();
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {!showRestartButton && (
        <ThemedText
        style={{ position: 'absolute', top: 100, left: 0, right: 0, textAlign: 'center', zIndex: 1000 }}
        fontSize={40}
        color={Colors.white}
      >
        {score.toString()}
      </ThemedText>
      )} 
      <GestureDetector gesture={gesture}>
        <View style={{ flex: 1 }}>
          <Canvas style={{ width, height }}>
            {/* BG */}
            <Image image={bg} width={width} height={height} fit={'cover'} />

            {/* Pipes */}
            <Image
              image={pipeTop}
              y={topPipeY}
              x={pipeX}
              width={pipeWidth}
              height={pipeHeight}
            />
            <Image
              image={pipeBottom}
              y={bottomPipeY}
              x={pipeX}
              width={pipeWidth}
              height={pipeHeight}
            />

            {/* Base */}
            <Image
              image={base}
              width={width}
              height={150}
              y={height - 75}
              x={0}
              fit={'cover'}
            />


            <Group
              clip={circlePath}
              transform={birdTransform}
              origin={birdOrigin}
            >
              <Image
                image={bird}
                x={birdX}
                y={birdY}
                width={avatarSize}
                height={avatarSize}
              />
            </Group>
          </Canvas>

          {showRestartButton && (
            <>
              <GameOverScrOverLay score={score} onRestart={handleRestart} onQuit={handleQuit} />
              {/* <TouchableOpacity
                style={styles.closeButton}
                onPress={handleQuit}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={32} color="#fff" />
              </TouchableOpacity>
              
              <View style={styles.restartButtonContainer}>
                <TouchableOpacity
                  style={styles.restartButton}
                  onPress={handleRestart}
                  activeOpacity={0.7}
                >
                  <ThemedText style={styles.restartButtonText} fontSize={24}>
                    Restart
                  </ThemedText>
                </TouchableOpacity>
              </View> */}
            </>
          )}
        </View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 40,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  restartButtonContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  restartButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  restartButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default GameScreen;
