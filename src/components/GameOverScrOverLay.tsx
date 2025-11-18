import React from 'react'
import { StyleSheet, TouchableOpacity, View } from 'react-native'
import Colors from '../constants/color'
import { ThemedText } from './Text'

const GameOverScrOverLay = ({ score, onRestart, onQuit }: { score: number, onRestart: () => void, onQuit: () => void }) => {
  return (
    <View style={styles.container}>
        <View style={styles.modalContainer}>
        <ThemedText fontSize={35} color={Colors.black}>Game Over</ThemedText>
        <View style={{height: 10}}/>
        <ThemedText fontSize={24} color={Colors.white}>Your score is: <ThemedText fontSize={24} color={Colors.black}>{score}</ThemedText></ThemedText>
        <View style={{height: 10}}/>
        <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.restartButton} onPress={onRestart}>
            <ThemedText fontSize={24} color={Colors.white}>Restart</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quitButton} onPress={onQuit}>
            <ThemedText fontSize={24} color={Colors.white}>Quit</ThemedText>
        </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

export default GameOverScrOverLay

const styles = StyleSheet.create({
    container:{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 999,
        flex: 1,
        width: '100%',
        height: '100%',
    },
    modalContainer:{
        backgroundColor: Colors.base[500],
        width: '80%',
        height: '25%',
        borderRadius: 12,
        borderWidth: 5,
        borderColor: Colors.base[100],
        alignItems: 'center',
        justifyContent:'center',
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
        padding: 20,
    },
    restartButton:{
        backgroundColor: Colors.success[400],
        height: 50,
        borderRadius: 12,
        borderWidth: 3,
        borderColor: Colors.white,
        flex:1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quitButton:{
        backgroundColor: Colors.danger[400],
        height: 50,
        borderRadius: 12,
        borderWidth: 3,
        borderColor: Colors.white,
        flex:1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonContainer:{
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        gap: 10,
    }
})