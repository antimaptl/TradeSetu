import 'react-native-gesture-handler';
import React, { Component } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import store, { persistor } from './app/store/store';
import Routes from './app/Navigations/Route';

export default class App extends Component {
  render() {
    return (
      <SafeAreaProvider>
        <SafeAreaView
          style={{
            flex: 1
          }}
        >
          <Provider store={store}>
            <PersistGate loading={null} persistor={persistor}>
              <Routes />
            </PersistGate>
          </Provider>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }
};

